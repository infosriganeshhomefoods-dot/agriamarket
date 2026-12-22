const express = require('express');
const multer = require('multer');
const { z } = require('zod');
const { SoilReport, Diagnosis, CropRule, Reading } = require('../models');
const { requireAuth, requireRole } = require('../middleware/auth');
const { uploadLimiter } = require('../middleware/rateLimit');
const { validate } = require('../validators/auth');
const { callMl } = require('../services/mlClient');

const router = express.Router();

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
});

const soilConfirmSchema = z.object({
  testDate: z.string(),
  values: z.object({
    n: z.number().min(0).optional(),
    p: z.number().min(0).optional(),
    k: z.number().min(0).optional(),
    ph: z.number().min(0).max(14).optional(),
    ec: z.number().min(0).optional(),
    oc: z.number().min(0).optional(),
  }),
  lastFertiliserDate: z.string().optional(),
  irrigationPerWeek: z.number().min(0).optional(),
});

router.post('/health/leaf', requireAuth, requireRole('farmer'), uploadLimiter, upload.single('image'), async (req, res, next) => {
  try {
    if (!req.file) return res.status(400).json({ message: 'Image file is required' });
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(req.file.mimetype)) {
      return res.status(400).json({ message: 'Only JPG, PNG, or WebP images are allowed' });
    }
    const crop = req.body.crop || 'chilli';
    const form = new FormData();
    form.append('crop', crop);
    form.append('image', new Blob([req.file.buffer], { type: req.file.mimetype }), req.file.originalname);

    const mlRes = await callMl('/leaf', { method: 'POST', body: form });
    const diag = await Diagnosis.create({
      farmerId: req.user._id,
      crop,
      label: mlRes.label,
      confidence: mlRes.confidence,
      causes: [{ cause: mlRes.label, evidence: mlRes.advice }],
    });
    return res.json({ ...mlRes, diagnosisId: diag._id });
  } catch (err) {
    return next(err);
  }
});

router.post('/health/soil/upload', requireAuth, requireRole('farmer'), uploadLimiter, upload.single('file'), async (req, res, next) => {
  try {
    if (!req.file) return res.status(400).json({ message: 'File is required' });
    const form = new FormData();
    form.append('file', new Blob([req.file.buffer], { type: req.file.mimetype }), req.file.originalname);
    const mlRes = await callMl('/soil/ocr', { method: 'POST', body: form });
    return res.json(mlRes);
  } catch (err) {
    return next(err);
  }
});

router.post('/health/soil', requireAuth, requireRole('farmer'), validate(soilConfirmSchema), async (req, res, next) => {
  try {
    const testDate = new Date(req.validated.testDate);
    if (Number.isNaN(testDate.getTime()) || testDate > new Date()) {
      return res.status(400).json({ message: 'testDate cannot be in the future' });
    }
    const twoYearsMs = 2 * 365 * 24 * 60 * 60 * 1000;
    const retestWarning = Date.now() - testDate.getTime() > twoYearsMs;
    const report = await SoilReport.create({
      farmerId: req.user._id,
      testDate,
      values: req.validated.values,
      confirmed: true,
      lastFertiliserDate: req.validated.lastFertiliserDate ? new Date(req.validated.lastFertiliserDate) : undefined,
      irrigationPerWeek: req.validated.irrigationPerWeek,
    });
    return res.status(201).json({ report, retestWarning });
  } catch (err) {
    return next(err);
  }
});

router.post('/health/analyse', requireAuth, requireRole('farmer'), async (req, res, next) => {
  try {
    const { diagnosisId, soilReportId, deviceId, crop } = req.body;
    const diag = diagnosisId ? await Diagnosis.findOne({ _id: diagnosisId, farmerId: req.user._id }) : null;
    const soil = soilReportId ? await SoilReport.findOne({ _id: soilReportId, farmerId: req.user._id, confirmed: true }) : null;
    const targetCrop = crop || (diag && diag.crop) || 'chilli';
    const rules = await CropRule.find({ crop: targetCrop });

    let sensorAverages = {};
    if (deviceId) {
      const readings = await Reading.find({ deviceId }).sort({ at: -1 }).limit(10);
      if (readings.length > 0) {
        sensorAverages = {
          moisture: readings.reduce((s, r) => s + r.moisture, 0) / readings.length,
          temp: readings.reduce((s, r) => s + r.temp, 0) / readings.length,
        };
      }
    }

    const mlRes = await callMl('/analyse', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        crop: targetCrop,
        leaf_label: diag ? diag.label : null,
        soil_values: soil ? soil.values : {},
        sensor_averages: sensorAverages,
        rules: rules.map((r) => ({ parameter: r.parameter, low: r.low, high: r.high, unit: r.unit })),
      }),
    });
    return res.json(mlRes);
  } catch (err) {
    return next(err);
  }
});

router.get('/health/history', requireAuth, requireRole('farmer'), async (req, res, next) => {
  try {
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 20));
    const items = await Diagnosis.find({ farmerId: req.user._id })
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit);
    return res.json({ page, items });
  } catch (err) {
    return next(err);
  }
});

module.exports = router;
