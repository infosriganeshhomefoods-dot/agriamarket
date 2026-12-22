import CropRule from '../models/CropRule.js';
import Storage from '../models/Storage.js';
import Guidance from '../models/Guidance.js';
import AuditLog from '../models/AuditLog.js';
import { SUPPORTED_CROPS } from '../utils/signals.js';
import { adminRulesSchema } from '../validators/soil.js';
import { adminStorageSchema, adminGuidanceSchema } from '../validators/storage.js';

export async function upsertCropRules(req, res, next) {
  try {
    const crop = SUPPORTED_CROPS.find(
      (c) => c.toLowerCase() === String(req.params.crop || '').toLowerCase()
    );
    if (!crop) {
      return res.status(404).json({ message: 'Crop not available' });
    }

    const parsed = adminRulesSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        message: 'Invalid input',
        fields: parsed.error.issues.map((i) => ({ field: i.path.join('.'), message: i.message }))
      });
    }

    const { source, reviewedBy, ranges } = parsed.data;
    const ops = ranges.map((r) => ({
      updateOne: {
        filter: { crop, parameter: r.parameter.toLowerCase() },
        update: {
          $set: {
            low: r.low,
            high: r.high,
            unit: r.unit,
            source,
            reviewedBy: reviewedBy || req.user.id
          }
        },
        upsert: true
      }
    }));

    await CropRule.bulkWrite(ops);
    await AuditLog.create({
      actor: req.user.id,
      action: 'UPDATE_CROP_RULES',
      target: `${crop}:${ranges.length}_rules`,
      ip: req.ip
    });

    const saved = await CropRule.find({ crop }).lean();
    return res.json({ crop, rules: saved });
  } catch (err) {
    return next(err);
  }
}

export async function addStorageFacility(req, res, next) {
  try {
    const parsed = adminStorageSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        message: 'Invalid input',
        fields: parsed.error.issues.map((i) => ({ field: i.path.join('.'), message: i.message }))
      });
    }

    const { lat, lng, ...rest } = parsed.data;
    const facility = await Storage.create({
      ...rest,
      geo: { type: 'Point', coordinates: [lng, lat] },
      verifiedAt: new Date()
    });

    await AuditLog.create({
      actor: req.user.id,
      action: 'ADD_STORAGE',
      target: `Storage:${facility.id}`,
      ip: req.ip
    });

    return res.status(201).json(facility);
  } catch (err) {
    return next(err);
  }
}

export async function upsertGuidance(req, res, next) {
  try {
    const crop = SUPPORTED_CROPS.find(
      (c) => c.toLowerCase() === String(req.params.crop || '').toLowerCase()
    );
    if (!crop) {
      return res.status(404).json({ message: 'Crop not available' });
    }

    const parsed = adminGuidanceSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        message: 'Invalid input',
        fields: parsed.error.issues.map((i) => ({ field: i.path.join('.'), message: i.message }))
      });
    }

    const doc = await Guidance.findOneAndUpdate(
      { crop },
      { $set: { ...parsed.data, crop } },
      { upsert: true, new: true, runValidators: true }
    );

    await AuditLog.create({
      actor: req.user.id,
      action: 'UPDATE_GUIDANCE',
      target: `Guidance:${crop}`,
      ip: req.ip
    });

    return res.json(doc);
  } catch (err) {
    return next(err);
  }
}
