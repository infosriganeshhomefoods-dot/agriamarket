const express = require('express');
const mongoose = require('mongoose');
const { Price, Forecast, Weather } = require('../models');
const { callMl } = require('../services/mlClient');
const { calcSupplyIndex } = require('../utils/formulas');

const router = express.Router();

router.get('/meta/crops', async (_req, res, next) => {
  try {
    const crops = await Price.distinct('commodity');
    const markets = await Price.distinct('market');
    return res.json({ crops, markets });
  } catch (err) {
    return next(err);
  }
});

router.get('/prices/history', async (req, res, next) => {
  try {
    const { crop, market, from, to, includeDemo } = req.query;
    if (!crop) return res.status(400).json({ message: 'crop is required' });
    const filter = { commodity: crop };
    if (includeDemo !== 'true') {
      filter.classification = mongoose.trusted({ $in: ['OFFICIAL_API', 'OFFICIAL_CSV'] });
    }
    if (market) filter.market = market;
    if (from || to) {
      filter.date = {};
      if (from) filter.date.$gte = new Date(from);
      if (to) filter.date.$lte = new Date(to);
    }
    const items = await Price.find(filter).sort({ date: 1 }).limit(180);
    if (items.length === 0) {
      return res.status(404).json({ message: 'Crop or market price history not found' });
    }
    return res.json({ items });
  } catch (err) {
    return next(err);
  }
});

router.get('/prices/compare', async (req, res, next) => {
  try {
    const { crop, date, includeDemo } = req.query;
    if (!crop) return res.status(400).json({ message: 'crop is required' });
    const filter = { commodity: crop };
    if (includeDemo !== 'true') {
      filter.classification = mongoose.trusted({ $in: ['OFFICIAL_API', 'OFFICIAL_CSV'] });
    }
    if (date) filter.date = new Date(date);
    const items = await Price.find(filter).sort({ date: -1, modalPrice: -1 }).limit(50);
    return res.json({ items });
  } catch (err) {
    return next(err);
  }
});

router.get('/prices/signals', async (req, res, next) => {
  try {
    const { crop, market } = req.query;
    if (!crop) return res.status(400).json({ message: 'crop is required' });
    const filter = { commodity: crop };
    if (market) filter.market = market;
    const history = await Price.find(filter).sort({ date: -1 }).limit(30);
    if (history.length < 7) {
      return res.json({
        supplyIndex: null,
        signal: 'insufficient_history',
        shock: false,
        note: 'Insufficient history (need at least 7 days)',
      });
    }
    const last7 = history.slice(0, 7).reduce((s, r) => s + (r.arrivals || 0), 0) / 7;
    const avgAll = history.reduce((s, r) => s + (r.arrivals || 0), 0) / history.length;
    const { index, signal } = calcSupplyIndex(last7, avgAll);
    const latest = history[0].modalPrice;
    const prevAvg = history.slice(1).reduce((s, r) => s + r.modalPrice, 0) / (history.length - 1);
    const pct = prevAvg > 0 ? ((latest - prevAvg) / prevAvg) * 100 : 0;
    return res.json({ supplyIndex: index, signal, shock: Math.abs(pct) >= 8 });
  } catch (err) {
    return next(err);
  }
});

router.get('/prices/forecast', async (req, res, next) => {
  try {
    const { crop, market } = req.query;
    if (!crop || !market) {
      return res.status(400).json({ message: 'crop and market are required' });
    }
    const cached = await Forecast.findOne({ commodity: crop, market }).sort({ madeOn: -1 });
    if (cached && Date.now() - cached.madeOn.getTime() < 24 * 60 * 60 * 1000) {
      return res.json(cached);
    }
    const history = await Price.find({ commodity: crop, market }).sort({ date: 1 }).limit(60);
    if (history.length === 0) {
      return res.status(404).json({ message: 'No model or price history available for this crop/market' });
    }
    const mlRes = await callMl('/forecast', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        crop,
        market,
        history: history.map((h) => ({
          date: h.date.toISOString().slice(0, 10),
          price: h.modalPrice,
          arrivals: h.arrivals,
        })),
      }),
    });
    const saved = await Forecast.create({
      commodity: crop,
      market,
      madeOn: new Date(),
      days: mlRes.days,
      modelName: mlRes.model_name,
      modelVersion: mlRes.model_version,
      metrics: mlRes.metrics,
      shock: false,
    });
    return res.json(saved);
  } catch (err) {
    return next(err);
  }
});

router.get('/weather/latest', async (req, res, next) => {
  try {
    const filter = {};
    if (req.query.district) filter.district = req.query.district;
    const items = await Weather.find(filter).sort({ date: -1 }).limit(35);
    return res.json({ items });
  } catch (err) {
    return next(err);
  }
});

module.exports = router;
