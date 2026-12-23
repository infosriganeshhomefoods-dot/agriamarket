const express = require('express');
const mongoose = require('mongoose');
const { AuditLog, Price } = require('../models');
const { requireAuth, requireRole } = require('../middleware/auth');
const { getIndiaMandiSyncStatus, runIndiaMandiSync } = require('../jobs/indiaMandiSyncJob');
const { normalizeStateName } = require('../services/indiaMandiApi');

const router = express.Router();

const LIVE_AND_OFFICIAL = ['OFFICIAL_API', 'OFFICIAL_CSV', 'SECONDARY_API'];
const ALL_NON_DEMO = ['OFFICIAL_API', 'OFFICIAL_CSV', 'SECONDARY_API', 'COMMUNITY_HISTORICAL'];

function buildFilter(query, { includeHistorical = false } = {}) {
  const filter = {};
  if (query.classification) {
    filter.classification = String(query.classification);
  } else if (query.view === 'historical' || query.includeHistorical === 'true' || includeHistorical) {
    filter.classification = mongoose.trusted({ $in: ALL_NON_DEMO });
  } else {
    filter.classification = mongoose.trusted({ $in: LIVE_AND_OFFICIAL });
  }
  if (query.state && String(query.state).toLowerCase() !== 'all') {
    filter.state = normalizeStateName(query.state) || String(query.state).trim();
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

router.get('/mandi/seasonality', async (req, res, next) => {
  try {
    const filter = buildFilter(req.query, { includeHistorical: true });
    const items = await Price.aggregate([
      { $match: filter },
      {
        $group: {
          _id: { $month: '$date' },
          avgModalPrice: { $avg: '$modalPrice' },
          recordsCount: { $sum: 1 },
        },
      },
      {
        $project: {
          _id: 0,
          month: '$_id',
          avgModalPrice: { $round: ['$avgModalPrice', 2] },
          recordsCount: 1,
        },
      },
      { $sort: { month: 1 } },
    ]);
    return res.json({ items });
  } catch (err) {
    return next(err);
  }
});

router.get('/mandi/ticker', async (_req, res, next) => {
  try {
    const filter = {
      classification: mongoose.trusted({ $in: ['OFFICIAL_API', 'OFFICIAL_CSV', 'SECONDARY_API'] }),
    };
    const items = await Price.aggregate([
      { $match: filter },
      { $sort: { date: -1 } },
      {
        $group: {
          _id: { state: '$state', commodity: '$commodity' },
          modalPrice: { $first: '$modalPrice' },
          market: { $first: '$market' },
          date: { $first: '$date' },
        },
      },
      {
        $project: {
          _id: 0,
          state: '$_id.state',
          commodity: '$_id.commodity',
          modalPrice: 1,
          market: 1,
          date: 1,
        },
      },
      { $sort: { commodity: 1, state: 1 } },
    ]);
    return res.json({ items });
  } catch (err) {
    return next(err);
  }
});

router.get('/mandi/best-mandis', async (req, res, next) => {
  try {
    const filter = buildFilter(req.query);
    const rows = await Price.find(filter).sort({ date: -1, modalPrice: -1 }).limit(100).lean();
    if (rows.length === 0) return res.json({ avgModalPrice: null, items: [] });
    const avgModalPrice = Math.round(rows.reduce((acc, r) => acc + r.modalPrice, 0) / rows.length);
    const seen = new Set();
    const top = [];
    for (const r of rows.sort((a, b) => b.modalPrice - a.modalPrice)) {
      const k = `${r.state}|${r.market}`;
      if (seen.has(k)) continue;
      seen.add(k);
      top.push({
        state: r.state,
        district: r.district,
        market: r.market,
        commodity: r.commodity,
        variety: r.variety,
        modalPrice: r.modalPrice,
        spreadAboveAvg: Math.round(r.modalPrice - avgModalPrice),
        date: r.date,
      });
      if (top.length >= 3) break;
    }
    return res.json({ avgModalPrice, items: top });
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

router.get('/mandi/commodities', async (req, res, next) => {
  try {
    const filter = buildFilter(req.query);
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
    const [items, stateAgg, districtAgg] = await Promise.all([
      Price.find(filter).sort({ modalPrice: -1 }).limit(100),
      Price.aggregate([
        { $match: filter },
        {
          $group: {
            _id: { state: '$state', commodity: '$commodity' },
            avgModalPrice: { $avg: '$modalPrice' },
            minPrice: { $min: '$minPrice' },
            maxPrice: { $max: '$maxPrice' },
            markets: { $addToSet: '$market' },
            recordsCount: { $sum: 1 },
          },
        },
        {
          $project: {
            _id: 0,
            state: '$_id.state',
            commodity: '$_id.commodity',
            avgModalPrice: { $round: ['$avgModalPrice', 2] },
            minPrice: 1,
            maxPrice: 1,
            marketsCount: { $size: '$markets' },
            recordsCount: 1,
          },
        },
        { $sort: { commodity: 1, state: 1 } },
      ]),
      Price.aggregate([
        { $match: filter },
        {
          $group: {
            _id: { state: '$state', district: '$district' },
            avgModalPrice: { $avg: '$modalPrice' },
            minPrice: { $min: '$minPrice' },
            maxPrice: { $max: '$maxPrice' },
            markets: { $addToSet: '$market' },
            recordsCount: { $sum: 1 },
          },
        },
        {
          $project: {
            _id: 0,
            state: '$_id.state',
            district: '$_id.district',
            avgModalPrice: { $round: ['$avgModalPrice', 2] },
            minPrice: 1,
            maxPrice: 1,
            marketsCount: { $size: '$markets' },
            recordsCount: 1,
          },
        },
        { $sort: { avgModalPrice: -1 } },
        { $limit: 30 },
      ]),
    ]);
    return res.json({ items, stateComparison: stateAgg, districtComparison: districtAgg });
  } catch (err) {
    return next(err);
  }
});

router.get('/mandi/summary', async (req, res, next) => {
  try {
    const filter = buildFilter(req.query);
    const [totalRecords, markets, districts, states, commodities, latestDoc, byClass, stateSummary] = await Promise.all([
      Price.countDocuments(filter),
      Price.distinct('market', filter),
      Price.distinct('district', filter),
      Price.distinct('state', filter),
      Price.distinct('commodity', filter),
      Price.findOne(filter).sort({ date: -1 }),
      Price.aggregate([
        { $match: filter },
        { $group: { _id: '$classification', count: { $sum: 1 } } },
      ]),
      Price.aggregate([
        { $match: filter },
        {
          $group: {
            _id: '$state',
            records: { $sum: 1 },
            markets: { $addToSet: '$market' },
            districts: { $addToSet: '$district' },
            latestDate: { $max: '$date' },
          },
        },
        {
          $project: {
            _id: 0,
            state: '$_id',
            records: 1,
            marketsCount: { $size: '$markets' },
            districtsCount: { $size: '$districts' },
            latestDate: 1,
          },
        },
        { $sort: { state: 1 } },
      ]),
    ]);
    const districtCountByState = Object.fromEntries(stateSummary.map((s) => [s.state, s.districtsCount]));
    const marketCountByState = Object.fromEntries(stateSummary.map((s) => [s.state, s.marketsCount]));
    return res.json({
      totalRecords,
      totalMarkets: markets.length,
      totalDistricts: districts.length,
      states: states.filter(Boolean).sort(),
      commodities: commodities.sort(),
      latestMarketDate: latestDoc ? latestDoc.date : null,
      sourceBreakdown: Object.fromEntries(byClass.map((b) => [b._id, b.count])),
      districtCountByState,
      marketCountByState,
      byState: stateSummary,
      sync: getIndiaMandiSyncStatus(),
    });
  } catch (err) {
    return next(err);
  }
});

router.get('/mandi/history', async (req, res, next) => {
  try {
    const filter = buildFilter(req.query, { includeHistorical: true });
    if (!filter.date) {
      filter.date = {
        $gte: new Date(String(req.query.from || '2021-12-01')),
        $lte: new Date(String(req.query.to || '2026-12-20')),
      };
    }
    const series = await Price.aggregate([
      { $match: filter },
      {
        $group: {
          _id: {
            month: { $dateToString: { format: '%Y-%m', date: '$date' } },
            state: '$state',
          },
          avgModalPrice: { $avg: '$modalPrice' },
          minPrice: { $min: '$minPrice' },
          maxPrice: { $max: '$maxPrice' },
          recordsCount: { $sum: 1 },
        },
      },
      {
        $project: {
          _id: 0,
          month: '$_id.month',
          state: '$_id.state',
          avgModalPrice: { $round: ['$avgModalPrice', 2] },
          minPrice: 1,
          maxPrice: 1,
          recordsCount: 1,
        },
      },
      { $sort: { month: 1, state: 1 } },
    ]);
    return res.json({ series });
  } catch (err) {
    return next(err);
  }
});

router.get('/weather/forecast', async (_req, res) => {
  const url = 'https://meteotrend.com/forecast/in/vijayawada/';
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 8000);
  try {
    const r = await fetch(url, {
      headers: { 'User-Agent': 'AgriMarket-AI-2.0/1.0' },
      signal: controller.signal,
    });
    clearTimeout(timer);
    if (!r.ok) {
      return res.status(502).json({ ok: false, source: 'meteotrend.com', url, error: `HTTP ${r.status}` });
    }
    const html = await r.text();
    const descMatch = html.match(/<meta\s+name="description"\s+content="([^"]+)"/i);
    const temps = [...html.matchAll(/([+-]?\d+)\s*(?:&deg;|°)\s*C/g)]
      .map((m) => Number(m[1]))
      .filter((n) => Number.isFinite(n) && n >= -10 && n <= 55)
      .slice(0, 12);
    return res.json({
      ok: true,
      source: 'meteotrend.com',
      url,
      location: 'Vijayawada, Andhra Pradesh',
      fetchedAt: new Date().toISOString(),
      summary: descMatch ? descMatch[1] : 'Vijayawada weather forecast',
      temperaturesC: temps,
    });
  } catch (err) {
    clearTimeout(timer);
    return res.json({
      ok: false,
      source: 'meteotrend.com',
      url,
      location: 'Vijayawada, Andhra Pradesh',
      fetchedAt: new Date().toISOString(),
      error: err.message,
    });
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
