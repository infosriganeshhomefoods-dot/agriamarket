const express = require('express');
const mongoose = require('mongoose');
const PriceAlert = require('../models/PriceAlert');
const { Price } = require('../models');
const { normalizeStateName } = require('../services/indiaMandiApi');

const router = express.Router();

router.get('/alerts', async (_req, res, next) => {
  try {
    const alerts = await PriceAlert.find({ active: true }).sort({ createdAt: -1 }).limit(20).lean();
    const nonDemo = {
      classification: mongoose.trusted({ $in: ['OFFICIAL_API', 'OFFICIAL_CSV', 'SECONDARY_API'] }),
    };
    const enriched = await Promise.all(
      alerts.map(async (a) => {
        const latest = await Price.findOne({ ...nonDemo, state: a.state, commodity: a.commodity })
          .sort({ date: -1, modalPrice: -1 })
          .lean();
        const currentPrice = latest ? latest.modalPrice : null;
        const triggered =
          currentPrice != null &&
          (a.direction === 'above' ? currentPrice >= a.targetPrice : currentPrice <= a.targetPrice);
        return {
          ...a,
          currentPrice,
          market: latest?.market || null,
          triggered,
        };
      })
    );
    return res.json({ items: enriched });
  } catch (err) {
    return next(err);
  }
});

router.post('/alerts', async (req, res, next) => {
  try {
    const state = normalizeStateName(req.body?.state) || String(req.body?.state || 'Andhra Pradesh').trim();
    const commodity = String(req.body?.commodity || '').trim().toLowerCase();
    const targetPrice = Number(req.body?.targetPrice);
    const direction = req.body?.direction === 'below' ? 'below' : 'above';
    if (!commodity || !(targetPrice > 0)) {
      return res.status(400).json({ message: 'Valid commodity and positive targetPrice are required' });
    }
    const created = await PriceAlert.create({ state, commodity, targetPrice, direction });
    return res.status(201).json(created);
  } catch (err) {
    return next(err);
  }
});

router.delete('/alerts/:id', async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: 'Invalid alert id' });
    }
    await PriceAlert.findByIdAndDelete(req.params.id);
    return res.json({ ok: true });
  } catch (err) {
    return next(err);
  }
});

module.exports = router;
