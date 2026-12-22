import mongoose from 'mongoose';
import Price from '../models/Price.js';
import Forecast from '../models/Forecast.js';
import AuditLog from '../models/AuditLog.js';

export async function getMonitoring(req, res, next) {
  try {
    const [latestPrice, priceCount, latestForecasts, recentJobLogs] = await Promise.all([
      Price.findOne().sort({ date: -1 }).select('date market commodity source').lean(),
      Price.countDocuments(),
      Forecast.find().sort({ madeOn: -1 }).limit(10).select('commodity market madeOn modelName modelVersion metrics shock').lean(),
      AuditLog.find({ action: 'DAILY_DATA_JOB' }).sort({ at: -1 }).limit(10).lean()
    ]);

    const failedJobs = recentJobLogs.filter((j) => String(j.target || '').includes('"failed"'));

    return res.json({
      dataFreshness: {
        latestPriceDate: latestPrice?.date || null,
        totalPriceRows: priceCount,
        source: latestPrice?.source || null
      },
      forecasts: latestForecasts,
      recentJobsCount: recentJobLogs.length,
      failedJobs
    });
  } catch (err) {
    return next(err);
  }
}

export async function getAuditLogs(req, res, next) {
  try {
    const limit = Math.min(Number(req.query.limit) || 20, 50);
    const page = Math.max(Number(req.query.page) || 1, 1);

    const filter = {};
    if (req.query.actor && mongoose.isValidObjectId(req.query.actor)) {
      filter.actor = req.query.actor;
    }
    if (req.query.from || req.query.to) {
      const range = {};
      if (req.query.from) {
        const d = new Date(String(req.query.from));
        if (!Number.isNaN(d.getTime())) range.$gte = d;
      }
      if (req.query.to) {
        const d = new Date(String(req.query.to));
        if (!Number.isNaN(d.getTime())) range.$lte = d;
      }
      if (Object.keys(range).length > 0) filter.at = mongoose.trusted(range);
    }

    const [items, total] = await Promise.all([
      AuditLog.find(filter)
        .sort({ at: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .populate('actor', 'name role')
        .lean(),
      AuditLog.countDocuments(filter)
    ]);

    return res.json({ page, limit, total, items });
  } catch (err) {
    return next(err);
  }
}
