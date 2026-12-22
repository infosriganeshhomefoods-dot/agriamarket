import CropRule from '../models/CropRule.js';
import AuditLog from '../models/AuditLog.js';
import { SUPPORTED_CROPS } from '../utils/signals.js';
import { adminRulesSchema } from '../validators/soil.js';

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
