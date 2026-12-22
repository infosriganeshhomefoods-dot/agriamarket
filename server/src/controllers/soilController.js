import axios from 'axios';
import mongoose from 'mongoose';
import SoilReport from '../models/SoilReport.js';
import Diagnosis from '../models/Diagnosis.js';
import CropRule from '../models/CropRule.js';
import Device from '../models/Device.js';
import Reading from '../models/Reading.js';
import { SUPPORTED_CROPS } from '../utils/signals.js';
import { soilSaveSchema, analyseSchema } from '../validators/soil.js';

const TWO_YEARS_MS = 730 * 24 * 60 * 60 * 1000;

export async function uploadSoilOcr(req, res) {
  if (!req.file) {
    return res.status(400).json({ message: 'Image or PDF file required' });
  }

  const form = new FormData();
  form.append(
    'file',
    new Blob([req.file.buffer], { type: req.file.mimetype }),
    req.file.originalname || 'soil_card'
  );

  const mlUrl = process.env.ML_URL || 'http://localhost:8000';
  try {
    const resp = await axios.post(`${mlUrl}/soil/ocr`, form, {
      headers: { 'x-api-key': process.env.ML_API_KEY || '' },
      timeout: 20000
    });
    return res.json({ ...resp.data, confirmed: false });
  } catch {
    return res.json({
      values: {},
      rawText: '',
      confirmed: false,
      manualFallback: true,
      message: 'OCR unavailable; please enter values manually.'
    });
  }
}

export async function saveSoilReport(req, res, next) {
  try {
    const parsed = soilSaveSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        message: 'Invalid input',
        fields: parsed.error.issues.map((i) => ({ field: i.path.join('.'), message: i.message }))
      });
    }

    const testDate = new Date(parsed.data.testDate);
    const retestWarning = Date.now() - testDate.getTime() > TWO_YEARS_MS;

    const saved = await SoilReport.create({
      farmerId: req.user.id,
      testDate,
      values: parsed.data.values,
      confirmed: true,
      lastFertiliserDate: parsed.data.lastFertiliserDate
        ? new Date(parsed.data.lastFertiliserDate)
        : undefined,
      irrigationPerWeek: parsed.data.irrigationPerWeek
    });

    return res.status(201).json({
      id: saved.id,
      testDate: saved.testDate,
      values: saved.values,
      confirmed: saved.confirmed,
      retestWarning
    });
  } catch (err) {
    return next(err);
  }
}

export async function analyseHealth(req, res, next) {
  try {
    const parsed = analyseSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ message: 'Invalid input' });
    }

    const crop = SUPPORTED_CROPS.find(
      (c) => c.toLowerCase() === parsed.data.crop.toLowerCase()
    );
    if (!crop) {
      return res.status(404).json({ message: 'Crop not available' });
    }

    let diagnosis = null;
    if (parsed.data.diagnosisId) {
      if (!mongoose.isValidObjectId(parsed.data.diagnosisId)) {
        return res.status(400).json({ message: 'Invalid diagnosisId' });
      }
      diagnosis = await Diagnosis.findById(parsed.data.diagnosisId);
      if (!diagnosis) return res.status(404).json({ message: 'Diagnosis not found' });
      if (String(diagnosis.farmerId) !== String(req.user.id)) {
        return res.status(403).json({ message: 'Forbidden' });
      }
    }

    let soilReport = null;
    if (parsed.data.soilReportId) {
      if (!mongoose.isValidObjectId(parsed.data.soilReportId)) {
        return res.status(400).json({ message: 'Invalid soilReportId' });
      }
      soilReport = await SoilReport.findById(parsed.data.soilReportId);
      if (!soilReport) return res.status(404).json({ message: 'Soil report not found' });
      if (String(soilReport.farmerId) !== String(req.user.id)) {
        return res.status(403).json({ message: 'Forbidden' });
      }
      // T8: unconfirmed OCR values are never used
      if (!soilReport.confirmed) {
        soilReport = null;
      }
    }

    let sensorAvg = null;
    if (parsed.data.deviceId && mongoose.isValidObjectId(parsed.data.deviceId)) {
      const device = await Device.findById(parsed.data.deviceId);
      if (!device) return res.status(404).json({ message: 'Device not found' });
      if (String(device.ownerId) !== String(req.user.id)) {
        return res.status(403).json({ message: 'Forbidden' });
      }
      const readings = await Reading.find({ deviceId: device._id }).sort({ at: -1 }).limit(10).lean();
      if (readings.length > 0) {
        const avgMoisture = readings.reduce((s, r) => s + r.moisture, 0) / readings.length;
        sensorAvg = { moisture: Number(avgMoisture.toFixed(1)) };
      }
    }

    const rules = await CropRule.find({ crop }).lean();
    const mlUrl = process.env.ML_URL || 'http://localhost:8000';
    let result;
    try {
      const resp = await axios.post(
        `${mlUrl}/analyse`,
        {
          crop,
          leafLabel: diagnosis?.label || null,
          soilValues: soilReport?.values || null,
          testDate: soilReport?.testDate ? soilReport.testDate.toISOString().slice(0, 10) : null,
          rules,
          sensorAvg
        },
        {
          headers: { 'x-api-key': process.env.ML_API_KEY || '' },
          timeout: 15000
        }
      );
      result = resp.data;
    } catch {
      return res.status(503).json({ message: 'Analysis service unavailable' });
    }

    if (diagnosis) {
      diagnosis.causes = result.causes || [];
      if (soilReport) diagnosis.soilReportId = soilReport._id;
      await diagnosis.save();
    }

    return res.json(result);
  } catch (err) {
    return next(err);
  }
}
