const express = require('express');
const mongoose = require('mongoose');
const { AuditLog, Price } = require('../models');
const { requireAuth, requireRole } = require('../middleware/auth');
const { getIndiaMandiSyncStatus, runIndiaMandiSync } = require('../jobs/indiaMandiSyncJob');

const router = express.Router();

function buildFilter(query) {
  const filter = {};
  if (query.classification) {
    filter.classification = String(query.classification);
  } else {
    filter.classification = mongoose.trusted({ $in: ['OFFICIAL_API', 'OFFICIAL_CSV', 'SECONDARY_API'] });
  }
  if (query.commodity) filter.commodity = String(query.commodity).toLowerCase();
  if (query.district) filter.district = String(query.district);
  if (query.market) filter.market = String(query.market);
  if (query.date) {
    filter.date = new Date(String(query.date));
  } else if (query.from || query.to) {
    filter.date = {};
    if (query.from) filter.date.$gte = new Date(String(query.from));
    if (query.to) filter.date.$lte = new Date(String(query.to));
  }
  return filter;
}

router.get('/mandi/prices', async (req, res, next) => {
  try {
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 50));
    const filter = buildFilter(req.query);
    const sortDir = req.query.sort === 'asc' ? 1 : -1;
    const [items, total] = await Promise.all([
      Price.find(filter)
        .sort({ date: sortDir, modalPrice: -1 })
        .skip((page - 1) * limit)
        .limit(limit),
      Price.countDocuments(filter),
    ]);
    return res.json({ page, limit, total, items });
  } catch (err) {
    return next(err);
  }
});

router.get('/mandi/latest', async (req, res, next) => {
  try {
    const filter = buildFilter(req.query);
    const latestDoc = await Price.findOne(filter).sort({ date: -1 });
    if (!latestDoc) return res.json({ latestDate: null, items: [] });
    const items = await Price.find({ ...filter, date: latestDoc.date })
      .sort({ modalPrice: -1 })
      .limit(200);
    return res.json({ latestDate: latestDoc.date, items });
  } catch (err) {
    return next(err);
  }
});

router.get('/mandi/commodities', async (_req, res, next) => {
  try {
    const filter = { classification: mongoose.trusted({ $in: ['OFFICIAL_API', 'OFFICIAL_CSV', 'SECONDARY_API'] }) };
    const items = await Price.distinct('commodity', filter);
    return res.json({ items: items.sort() });
  } catch (err) {
    return next(err);
  }
});

router.get('/mandi/districts', async (req, res, next) => {
  try {
    const filter = buildFilter(req.query);
    const items = await Price.distinct('district', filter);
    return res.json({ items: items.filter(Boolean).sort() });
  } catch (err) {
    return next(err);
  }
});

router.get('/mandi/markets', async (req, res, next) => {
  try {
    const filter = buildFilter(req.query);
    const items = await Price.distinct('market', filter);
    return res.json({ items: items.filter(Boolean).sort() });
  } catch (err) {
    return next(err);
  }
});

router.get('/mandi/compare', async (req, res, next) => {
  try {
    const filter = buildFilter(req.query);
    const items = await Price.find(filter).sort({ modalPrice: -1 }).limit(100);
    return res.json({ items });
  } catch (err) {
    return next(err);
  }
});

router.get('/mandi/summary', async (_req, res, next) => {
  try {
    const nonDemo = { classification: mongoose.trusted({ $in: ['OFFICIAL_API', 'OFFICIAL_CSV', 'SECONDARY_API'] }) };
    const [totalRecords, markets, districts, commodities, latestDoc, byClass] = await Promise.all([
      Price.countDocuments(nonDemo),
      Price.distinct('market', nonDemo),
      Price.distinct('district', nonDemo),
      Price.distinct('commodity', nonDemo),
      Price.findOne(nonDemo).sort({ date: -1 }),
      Price.aggregate([
        { $group: { _id: '$classification', count: { $sum: 1 } } },
      ]),
    ]);
    return res.json({
      totalRecords,
      totalMarkets: markets.length,
      totalDistricts: districts.length,
      commodities: commodities.sort(),
      latestMarketDate: latestDoc ? latestDoc.date : null,
      sourceBreakdown: Object.fromEntries(byClass.map((b) => [b._id, b.count])),
      sync: getIndiaMandiSyncStatus(),
    });
  } catch (err) {
    return next(err);
  }
});

router.get('/mandi/sync/status', (_req, res) => {
  return res.json(getIndiaMandiSyncStatus());
});

router.post('/mandi/sync', requireAuth, requireRole('admin'), async (req, res, next) => {
  try {
    const result = await runIndiaMandiSync({ date: req.body?.date });
    await AuditLog.create({
      actor: req.user._id,
      action: 'mandi.sync',
      target: JSON.stringify(result).slice(0, 120),
      ip: req.ip,
    });
    return res.json(result);
  } catch (err) {
    return next(err);
  }
});

module.exports = router;
