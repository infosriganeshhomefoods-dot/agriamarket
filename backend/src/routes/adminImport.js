const express = require('express');
const multer = require('multer');
const { Price, AuditLog } = require('../models');
const { requireAuth, requireRole } = require('../middleware/auth');
const { syncOpenMeteoWeather, syncDataGovPrices } = require('../jobs/liveSyncJob');

const router = express.Router();
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 5 * 1024 * 1024 } });

const REQUIRED_COLUMNS = [
  'date',
  'state',
  'district',
  'market',
  'commodity',
  'variety',
  'minPrice',
  'maxPrice',
  'modalPrice',
  'arrivals',
  'source',
];

function parseCsvLine(line) {
  return line.split(',').map((s) => s.trim());
}

router.post(
  '/admin/data/import',
  requireAuth,
  requireRole('admin'),
  upload.single('file'),
  async (req, res, next) => {
    try {
      if (!req.file) return res.status(400).json({ message: 'CSV file is required' });
      const text = req.file.buffer.toString('utf-8').trim();
      const lines = text.split(/\r?\n/).filter(Boolean);
      if (lines.length < 2) {
        return res.status(400).json({ message: 'CSV must include header and at least one row' });
      }
      const headers = parseCsvLine(lines[0]);
      const missing = REQUIRED_COLUMNS.filter((c) => !headers.includes(c));
      if (missing.length > 0) {
        return res.status(400).json({
          message: 'Invalid CSV columns',
          fields: { missingColumns: missing.join(', ') },
        });
      }

      const idx = Object.fromEntries(headers.map((h, i) => [h, i]));
      let inserted = 0;
      let duplicates = 0;
      const rejected = [];

      for (let r = 1; r < lines.length; r += 1) {
        const cols = parseCsvLine(lines[r]);
        const date = new Date(cols[idx.date]);
        const minPrice = Number(cols[idx.minPrice]);
        const maxPrice = Number(cols[idx.maxPrice]);
        const modalPrice = Number(cols[idx.modalPrice]);
        const arrivals = Number(cols[idx.arrivals]);

        if (
          Number.isNaN(date.getTime()) ||
          !(minPrice > 0) ||
          !(maxPrice > 0) ||
          !(modalPrice > 0) ||
          !(arrivals >= 0)
        ) {
          rejected.push({ row: r + 1, reason: 'Invalid date or non-positive price/arrivals' });
          continue;
        }

        const doc = {
          date,
          state: cols[idx.state],
          district: cols[idx.district],
          market: cols[idx.market],
          commodity: cols[idx.commodity].toLowerCase(),
          variety: cols[idx.variety] || 'Standard',
          minPrice,
          maxPrice,
          modalPrice,
          arrivals,
          source: cols[idx.source],
        };

        try {
          const result = await Price.updateOne(
            { market: doc.market, commodity: doc.commodity, variety: doc.variety, date: doc.date },
            { $setOnInsert: doc },
            { upsert: true }
          );
          if (result.upsertedCount > 0) inserted += 1;
          else duplicates += 1;
        } catch (err) {
          rejected.push({ row: r + 1, reason: err.message });
        }
      }

      await AuditLog.create({
        actor: req.user._id,
        action: 'data.import',
        target: `${inserted} inserted, ${duplicates} duplicates, ${rejected.length} rejected`,
        ip: req.ip,
      });

      return res.json({ inserted, duplicates, rejected });
    } catch (err) {
      return next(err);
    }
  }
);

router.post('/admin/data/sync-live', requireAuth, requireRole('admin'), async (req, res, next) => {
  try {
    const weather = await syncOpenMeteoWeather();
    const prices = await syncDataGovPrices();
    await AuditLog.create({
      actor: req.user._id,
      action: 'data.sync_live',
      target: `weather=${weather.synced}, prices=${prices.synced}`,
      ip: req.ip,
    });
    return res.json({ weather, prices });
  } catch (err) {
    return next(err);
  }
});

module.exports = router;
