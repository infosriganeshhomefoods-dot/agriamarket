const express = require('express');
const env = require('../config/env');
const { getSyncStatus } = require('../jobs/liveSyncJob');
const { Price, Weather, Forecast, Listing, Buyer, Device, Reading } = require('../models');

const router = express.Router();

router.get('/health', (_req, res) => {
  res.json({ status: 'ok', service: 'agrimarket-server' });
});

router.get('/monitoring/live', async (_req, res, next) => {
  try {
    const [priceCount, officialPriceCount, demoPriceCount, weatherCount, forecastCount, listingCount, buyerCount, deviceCount, readingCount] =
      await Promise.all([
        Price.countDocuments(),
        Price.countDocuments({ classification: { $in: ['OFFICIAL_API', 'OFFICIAL_CSV'] } }),
        Price.countDocuments({ classification: 'DEMO' }),
        Weather.countDocuments(),
        Forecast.countDocuments(),
        Listing.countDocuments(),
        Buyer.countDocuments(),
        Device.countDocuments(),
        Reading.countDocuments(),
      ]);

    const latestPrice = await Price.findOne().sort({ date: -1 });
    const latestWeather = await Weather.find().sort({ date: -1 }).limit(5);

    let aiStatus = 'offline';
    try {
      const mlRes = await fetch(`${env.mlServiceUrl}/health`);
      if (mlRes.ok) aiStatus = 'online';
    } catch {
      aiStatus = 'offline';
    }

    return res.json({
      checkedAt: new Date().toISOString(),
      backend: 'online',
      aiService: aiStatus,
      counts: {
        prices: priceCount,
        officialPrices: officialPriceCount,
        demoPrices: demoPriceCount,
        weather: weatherCount,
        forecasts: forecastCount,
        listings: listingCount,
        buyers: buyerCount,
        devices: deviceCount,
        readings: readingCount,
      },
      syncStatus: getSyncStatus(),
      latestPriceDate: latestPrice ? latestPrice.date : null,
      latestPriceSource: latestPrice ? latestPrice.source : null,
      latestWeather,
    });
  } catch (err) {
    return next(err);
  }
});

module.exports = router;
