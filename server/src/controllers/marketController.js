import mongoose from 'mongoose';
import Price from '../models/Price.js';
import Forecast from '../models/Forecast.js';
import { SUPPORTED_CROPS, computeSupplyIndex, classifyDemandSupply } from '../utils/signals.js';

function normalizeCropParam(raw) {
  if (!raw || typeof raw !== 'string') return null;
  const match = SUPPORTED_CROPS.find((c) => c.toLowerCase() === raw.trim().toLowerCase());
  return match || null;
}

export async function getMetaCrops(req, res, next) {
  try {
    const [dbCrops, dbMarkets] = await Promise.all([
      Price.distinct('commodity'),
      Price.distinct('market')
    ]);
    return res.json({
      supportedCrops: SUPPORTED_CROPS,
      crops: dbCrops.sort(),
      markets: dbMarkets.sort()
    });
  } catch (err) {
    return next(err);
  }
}

export async function getPriceHistory(req, res, next) {
  try {
    const crop = normalizeCropParam(req.query.crop);
    if (!crop) {
      return res.status(404).json({ message: 'Crop not available' });
    }

    const filter = { commodity: crop };
    if (req.query.market) {
      filter.market = String(req.query.market).trim();
    }
    if (req.query.from || req.query.to) {
      const dateRange = {};
      if (req.query.from) {
        const fromDate = new Date(String(req.query.from));
        if (!Number.isNaN(fromDate.getTime())) dateRange.$gte = fromDate;
      }
      if (req.query.to) {
        const toDate = new Date(String(req.query.to));
        if (!Number.isNaN(toDate.getTime())) dateRange.$lte = toDate;
      }
      if (Object.keys(dateRange).length > 0) {
        filter.date = mongoose.trusted(dateRange);
      }
    }

    const limit = Math.min(Number(req.query.limit) || 50, 50);
    const page = Math.max(Number(req.query.page) || 1, 1);

    const [items, total] = await Promise.all([
      Price.find(filter)
        .sort({ date: 1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),
      Price.countDocuments(filter)
    ]);

    return res.json({ crop, page, limit, total, items });
  } catch (err) {
    return next(err);
  }
}

export async function comparePrices(req, res, next) {
  try {
    const crop = normalizeCropParam(req.query.crop);
    if (!crop) {
      return res.json({ crop: req.query.crop || null, items: [] });
    }

    const filter = { commodity: crop };
    if (req.query.date) {
      const target = new Date(String(req.query.date));
      if (!Number.isNaN(target.getTime())) {
        const start = new Date(target);
        start.setUTCHours(0, 0, 0, 0);
        const end = new Date(target);
        end.setUTCHours(23, 59, 59, 999);
        filter.date = mongoose.trusted({ $gte: start, $lte: end });
      }
    }

    const items = await Price.find(filter).sort({ modalPrice: -1 }).limit(50).lean();
    return res.json({ crop, items });
  } catch (err) {
    return next(err);
  }
}

export async function getPriceSignals(req, res, next) {
  try {
    const crop = normalizeCropParam(req.query.crop);
    if (!crop) {
      return res.status(404).json({ message: 'Crop not available' });
    }

    const filter = { commodity: crop };
    if (req.query.market) {
      filter.market = String(req.query.market).trim();
    }

    const recent = await Price.find(filter).sort({ date: -1 }).limit(30).lean();
    if (recent.length < 7) {
      return res.json({
        crop,
        market: req.query.market || 'All',
        supplyIndex: null,
        insufficientHistory: true,
        signal: 'Insufficient history (fewer than 7 trading days)',
        shock: false,
        seasonalInfoNote: 'Past seasonal prices and arrival trends are shown for information only.'
      });
    }

    const last7 = recent.slice(0, 7);
    const prev = recent.slice(7);
    const last7AvgArrivals = last7.reduce((sum, r) => sum + (r.arrivals || 0), 0) / last7.length;
    const baselineArrivals =
      prev.length > 0
        ? prev.reduce((sum, r) => sum + (r.arrivals || 0), 0) / prev.length
        : last7AvgArrivals;

    const supplyIndex = computeSupplyIndex(last7AvgArrivals, baselineArrivals);
    const latestPrice = last7[0].modalPrice;
    const weekAgoPrice = last7[last7.length - 1].modalPrice;
    const priceTrendPct = weekAgoPrice > 0 ? ((latestPrice - weekAgoPrice) / weekAgoPrice) * 100 : 0;

    const classified = classifyDemandSupply(supplyIndex, priceTrendPct);
    const latestForecast = await Forecast.findOne({
      commodity: crop,
      ...(req.query.market ? { market: String(req.query.market).trim() } : {})
    })
      .sort({ madeOn: -1 })
      .lean();

    const seasonalTrends = await Price.aggregate([
      { $match: filter },
      {
        $group: {
          _id: { $month: '$date' },
          avgPrice: { $avg: '$modalPrice' },
          avgArrivals: { $avg: '$arrivals' },
          count: { $sum: 1 }
        }
      },
      { $sort: { _id: 1 } }
    ]);

    return res.json({
      crop,
      market: req.query.market || 'All',
      lastDataDate: last7[0].date,
      supplyIndex,
      priceTrendPct: Number(priceTrendPct.toFixed(2)),
      ...classified,
      shock: Boolean(latestForecast?.shock),
      seasonalTrends,
      seasonalInfoNote: 'Past seasonal prices and arrival trends are shown for information only, not as a promise.'
    });
  } catch (err) {
    return next(err);
  }
}
