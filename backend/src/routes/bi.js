const express = require('express');
const mongoose = require('mongoose');
const path = require('path');
const fs = require('fs');
const { Price } = require('../models');

const router = express.Router();
const PBI_DATA_DIR = path.resolve(__dirname, '../../../powerbi/data');

const ALLOWED_TABLES = new Set([
  'DimDate',
  'DimState',
  'DimDistrict',
  'DimMandi',
  'DimMarket',
  'DimCrop',
  'DimVariety',
  'DimGrade',
  'DimSource',
  'DimModel',
  'FactMarketPrices',
  'FactWeather',
  'FactForecast',
  'FactForecastMetrics',
  'FactPriceShocks',
  'FactArrivals',
  'FactDataQuality',
]);

router.get('/bi/tables', (_req, res) => {
  const files = fs.existsSync(PBI_DATA_DIR)
    ? fs.readdirSync(PBI_DATA_DIR).filter((f) => f.endsWith('.csv'))
    : [];
  res.json({
    tables: files.map((f) => ({
      name: f.replace(/\.csv$/, ''),
      endpoint: `/api/bi/export/${f.replace(/\.csv$/, '')}`,
      bytes: fs.statSync(path.join(PBI_DATA_DIR, f)).size,
    })),
  });
});

router.get('/bi/export/:table', (req, res) => {
  const table = String(req.params.table || '').replace(/\.csv$/, '');
  if (!ALLOWED_TABLES.has(table)) {
    return res.status(404).json({ message: 'Unknown analytics table' });
  }
  const filePath = path.join(PBI_DATA_DIR, `${table}.csv`);
  if (!fs.existsSync(filePath)) {
    return res.status(404).json({ message: 'Analytics export not generated yet' });
  }
  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  return res.sendFile(filePath);
});

router.get('/bi/data-quality', async (_req, res, next) => {
  try {
    const breakdown = await Price.aggregate([
      {
        $group: {
          _id: {
            state: '$state',
            classification: '$classification',
          },
          records: { $sum: 1 },
          minDate: { $min: '$date' },
          maxDate: { $max: '$date' },
        },
      },
      { $sort: { '_id.state': 1, '_id.classification': 1 } },
    ]);
    return res.json({
      generatedAt: new Date().toISOString(),
      demoExcludedFromAnalytics: true,
      breakdown: breakdown.map((b) => ({
        state: b._id.state,
        classification: b._id.classification || 'DEMO',
        records: b.records,
        minDate: b.minDate,
        maxDate: b.maxDate,
      })),
    });
  } catch (err) {
    return next(err);
  }
});

router.get('/bi/summary', async (_req, res, next) => {
  try {
    const nonDemo = {
      classification: mongoose.trusted({
        $in: ['OFFICIAL_API', 'OFFICIAL_CSV', 'SECONDARY_API', 'COMMUNITY_HISTORICAL'],
      }),
    };
    const [totalRecords, states, districts, markets, commodities] = await Promise.all([
      Price.countDocuments(nonDemo),
      Price.distinct('state', nonDemo),
      Price.distinct('district', nonDemo),
      Price.distinct('market', nonDemo),
      Price.distinct('commodity', nonDemo),
    ]);
    return res.json({
      totalRecords,
      states: states.filter(Boolean).sort(),
      districtsCount: districts.length,
      marketsCount: markets.length,
      commodities: commodities.filter(Boolean).sort(),
    });
  } catch (err) {
    return next(err);
  }
});

module.exports = router;
