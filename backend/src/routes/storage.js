const express = require('express');
const { z } = require('zod');
const { Storage, Guidance } = require('../models');
const { requireAuth, requireRole } = require('../middleware/auth');
const { validate } = require('../validators/auth');
const { calcStoreGain } = require('../utils/formulas');

const router = express.Router();

const decisionSchema = z.object({
  qty: z.number().positive(),
  todayPrice: z.number().positive(),
  laterPrice: z.number().positive(),
  lossPct: z.number().min(0).max(100).default(0),
  days: z.number().int().min(1).max(180),
  storageCost: z.number().min(0).default(0),
  extraTransport: z.number().min(0).default(0),
});

router.get('/storage/nearby', async (req, res, next) => {
  try {
    const lat = Number(req.query.lat);
    const lng = Number(req.query.lng);
    const radiusKm = Math.min(200, Math.max(1, Number(req.query.radiusKm) || 50));
    const type = req.query.type;

    if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
      return res.status(400).json({ message: 'Valid lat and lng are required' });
    }
    const filter = {
      geo: {
        $near: {
          $geometry: { type: 'Point', coordinates: [lng, lat] },
          $maxDistance: radiusKm * 1000,
        },
      },
    };
    if (type) filter.type = type;
    const items = await Storage.find(filter).limit(30);
    return res.json({ radiusKm, items });
  } catch (err) {
    return next(err);
  }
});

router.get('/guidance/:crop', async (req, res, next) => {
  try {
    const item = await Guidance.findOne({ crop: req.params.crop, published: true });
    if (!item) return res.status(404).json({ message: 'Published guidance not found for crop' });
    return res.json(item);
  } catch (err) {
    return next(err);
  }
});

router.post('/storage/decision', requireAuth, requireRole('farmer'), validate(decisionSchema), (req, res) => {
  const result = calcStoreGain(req.validated);
  const warning =
    req.validated.days > 7
      ? 'Forecasts beyond 7 days carry higher price uncertainty.'
      : null;
  return res.json({ ...result, days: req.validated.days, warning });
});

module.exports = router;
