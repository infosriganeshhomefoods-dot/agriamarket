import mongoose from 'mongoose';
import Storage from '../models/Storage.js';
import { storageDecisionSchema } from '../validators/storage.js';
import { haversineKm, storeGain } from '../utils/formulas.js';

const MAX_RADIUS_KM = 100;

export async function getNearbyStorage(req, res, next) {
  try {
    const filter = {};
    if (req.query.type && ['cold', 'warehouse', 'other'].includes(String(req.query.type))) {
      filter.type = String(req.query.type);
    }
    if (req.query.district) {
      filter.district = new RegExp(`^${String(req.query.district).trim()}$`, 'i');
    }

    const lat = Number(req.query.lat);
    const lng = Number(req.query.lng);
    const hasCoords = Number.isFinite(lat) && Number.isFinite(lng);
    const requestedRadius = Number(req.query.radiusKm) || 25;
    const radiusKm = Math.max(1, Math.min(MAX_RADIUS_KM, requestedRadius));

    let items;
    if (hasCoords) {
      items = await Storage.find({
        ...filter,
        geo: mongoose.trusted({
          $nearSphere: {
            $geometry: { type: 'Point', coordinates: [lng, lat] },
            $maxDistance: radiusKm * 1000
          }
        })
      })
        .limit(50)
        .lean();
    } else {
      items = await Storage.find(filter).sort({ verifiedAt: -1 }).limit(50).lean();
    }

    const results = items.map((s) => ({
      id: s._id,
      name: s.name,
      type: s.type,
      district: s.district,
      contact: s.contact,
      capacity: s.capacity,
      sourceUrl: s.sourceUrl,
      verifiedAt: s.verifiedAt,
      distanceKm: hasCoords ? Number((haversineKm([lng, lat], s.geo?.coordinates) ?? 0).toFixed(1)) : null,
      capacityNote: 'Confirm available capacity by phone before transport.'
    }));

    return res.json({ radiusKm, items: results });
  } catch (err) {
    return next(err);
  }
}

export function decideStoreOrSell(req, res) {
  const parsed = storageDecisionSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({
      message: 'Invalid input',
      fields: parsed.error.issues.map((i) => ({ field: i.path.join('.'), message: i.message }))
    });
  }

  const { days, ...params } = parsed.data;
  const calc = storeGain(params);
  const warning =
    days > 7
      ? 'Price forecast covers 7 days only; do not use it to advise long-term storage.'
      : null;

  return res.json({
    days,
    ...calc,
    recommendation: calc.storeGain > 0 ? 'store' : 'sell',
    warning
  });
}
