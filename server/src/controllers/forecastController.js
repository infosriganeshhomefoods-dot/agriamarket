import axios from 'axios';
import mongoose from 'mongoose';
import Price from '../models/Price.js';
import Weather from '../models/Weather.js';
import Forecast from '../models/Forecast.js';
import { SUPPORTED_CROPS } from '../utils/signals.js';

function normalizeCrop(raw) {
  if (!raw || typeof raw !== 'string') return null;
  return SUPPORTED_CROPS.find((c) => c.toLowerCase() === raw.trim().toLowerCase()) || null;
}

export async function getForecast(req, res, next) {
  try {
    const crop = normalizeCrop(req.query.crop);
    if (!crop) {
      return res.status(404).json({ message: 'Crop not available' });
    }
    const market = String(req.query.market || '').trim();
    if (!market) {
      return res.status(400).json({ message: 'Market is required' });
    }

    const todayStart = new Date();
    todayStart.setUTCHours(0, 0, 0, 0);

    const cached = await Forecast.findOne({
      commodity: crop,
      market,
      madeOn: mongoose.trusted({ $gte: todayStart })
    })
      .sort({ madeOn: -1 })
      .lean();

    if (cached) {
      return res.json({ ...cached, cached: true });
    }

    const prices = await Price.find({ commodity: crop, market })
      .sort({ date: -1 })
      .limit(120)
      .lean();

    if (prices.length === 0) {
      return res.status(404).json({ message: 'No price history found for crop and market' });
    }

    const district = prices[0].district || market;
    const weatherRows = await Weather.find({ district }).sort({ date: -1 }).limit(120).lean();
    const rainMap = new Map(
      weatherRows.map((w) => [new Date(w.date).toISOString().slice(0, 10), w.rainfallMm || 0])
    );

    const history = [...prices].reverse().map((p) => {
      const dateStr = new Date(p.date).toISOString().slice(0, 10);
      return {
        date: dateStr,
        modal_price: p.modalPrice,
        arrivals: p.arrivals || 0,
        rainfall_mm: rainMap.get(dateStr) || 0
      };
    });

    const mlUrl = process.env.ML_URL || 'http://localhost:8000';
    let mlData;
    try {
      const resp = await axios.post(
        `${mlUrl}/forecast`,
        { crop, market, history },
        {
          headers: { 'x-api-key': process.env.ML_API_KEY || '' },
          timeout: 10000
        }
      );
      mlData = resp.data;
    } catch (err) {
      const status = err.response?.status;
      if (status === 404) {
        return res.status(404).json({ message: 'Forecast model not available' });
      }
      if (status === 400) {
        return res.status(400).json({ message: err.response.data?.detail || 'Insufficient history' });
      }
      return res.status(503).json({ message: 'Forecast service unavailable' });
    }

    const saved = await Forecast.create({
      commodity: crop,
      market,
      madeOn: new Date(),
      days: mlData.days.map((d) => ({
        date: new Date(d.date),
        low: d.low,
        mid: d.mid,
        high: d.high
      })),
      modelName: mlData.modelName,
      modelVersion: mlData.modelVersion,
      metrics: mlData.metrics,
      shock: Boolean(mlData.shock),
      reasons: (mlData.reasons || []).map((r) => ({
        feature: r.feature,
        effect: r.effect
      }))
    });

    return res.json({
      ...saved.toObject(),
      dataDate: mlData.dataDate,
      shockDetail: mlData.shockDetail,
      forecastAlertPct: mlData.forecastAlertPct,
      cached: false
    });
  } catch (err) {
    return next(err);
  }
}
