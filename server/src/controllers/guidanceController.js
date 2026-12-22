import Guidance from '../models/Guidance.js';
import { SUPPORTED_CROPS } from '../utils/signals.js';

export async function getGuidance(req, res, next) {
  try {
    const crop = SUPPORTED_CROPS.find(
      (c) => c.toLowerCase() === String(req.params.crop || '').toLowerCase()
    );
    if (!crop) {
      return res.status(404).json({ message: 'Crop not available' });
    }

    const doc = await Guidance.findOne({ crop, published: true }).lean();
    if (!doc) {
      return res.status(404).json({ message: 'Published guidance not found' });
    }

    const lang = req.query.language === 'en' ? 'en' : 'te';
    return res.json({
      crop: doc.crop,
      harvestSign: doc.harvestSigns?.[lang] || doc.harvestSigns?.en,
      preservation: doc.preservation?.[lang] || doc.preservation?.en,
      storageTemp: doc.storageTemp,
      moisture: doc.moisture,
      source: doc.source,
      reviewedBy: doc.reviewedBy
    });
  } catch (err) {
    return next(err);
  }
}
