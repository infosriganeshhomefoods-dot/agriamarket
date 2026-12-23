const express = require('express');
const mongoose = require('mongoose');

const router = express.Router();

router.get('/dl-forecast', async (req, res, next) => {
  try {
    const state = String(req.query.state || 'Andhra Pradesh');
    const crop = String(req.query.crop || 'tomato');
    const db = mongoose.connection.db;
    const forecast = await db.collection('dl_forecasts').findOne({ state, crop }, { projection: { _id: 0 } });
    const history = await db.collection('prices').aggregate([
      { $match: { state, $or: [{ normalizedCommodity: crop }, { commodity: crop }], classification: { $ne: 'DEMO' } } },
      { $group: { _id: { $dateToString: { format: '%Y-%m-%d', date: '$date' } }, price: { $avg: '$modalPrice' } } },
      { $sort: { _id: -1 } },
      { $limit: 90 },
    ]).toArray();
    res.json({ forecast, history: history.reverse().map((h) => ({ date: h._id, price: h.price })) });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
