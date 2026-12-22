import Price from '../models/Price.js';
import AuditLog from '../models/AuditLog.js';
import { SUPPORTED_CROPS } from '../utils/signals.js';

const REQUIRED_COLS = ['date', 'market', 'commodity', 'modal_price'];

function parseCsvLines(text) {
  const lines = text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  if (lines.length < 2) {
    return { headers: [], rows: [] };
  }
  const headers = lines[0].split(',').map((h) => h.trim().toLowerCase());
  const rows = lines.slice(1).map((line) => {
    const cols = line.split(',').map((c) => c.trim());
    const obj = {};
    headers.forEach((h, idx) => {
      obj[h] = cols[idx] ?? '';
    });
    return obj;
  });
  return { headers, rows };
}

export async function importPriceCsv(req, res, next) {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'CSV file required' });
    }

    const { headers, rows } = parseCsvLines(req.file.buffer.toString('utf8'));
    const missingCols = REQUIRED_COLS.filter((c) => !headers.includes(c));
    if (missingCols.length > 0) {
      return res.status(400).json({
        message: 'Invalid CSV columns',
        fields: missingCols.map((c) => ({ field: c, message: 'Missing required column' }))
      });
    }

    const rejectedRows = [];
    const ops = [];

    rows.forEach((row, index) => {
      const lineNum = index + 2;
      const date = new Date(row.date);
      const modalPrice = Number(row.modal_price);
      const minPrice = row.min_price ? Number(row.min_price) : modalPrice;
      const maxPrice = row.max_price ? Number(row.max_price) : modalPrice;
      const arrivals = row.arrivals ? Number(row.arrivals) : 0;
      const crop = SUPPORTED_CROPS.find(
        (c) => c.toLowerCase() === String(row.commodity || '').toLowerCase()
      );

      if (Number.isNaN(date.getTime())) {
        rejectedRows.push({ row: lineNum, reason: 'Invalid date' });
        return;
      }
      if (!crop) {
        rejectedRows.push({ row: lineNum, reason: 'Unsupported commodity' });
        return;
      }
      if (!Number.isFinite(modalPrice) || modalPrice <= 0) {
        rejectedRows.push({ row: lineNum, reason: 'Non-positive modal_price' });
        return;
      }
      if (!row.market) {
        rejectedRows.push({ row: lineNum, reason: 'Missing market' });
        return;
      }

      const variety = row.variety || 'Other';
      ops.push({
        updateOne: {
          filter: { market: row.market, commodity: crop, variety, date },
          update: {
            $set: {
              state: row.state || 'Andhra Pradesh',
              district: row.district || row.market,
              minPrice: minPrice > 0 ? minPrice : modalPrice,
              maxPrice: maxPrice > 0 ? maxPrice : modalPrice,
              modalPrice,
              arrivals: arrivals >= 0 ? arrivals : 0,
              source: row.source || 'ADMIN_CSV'
            }
          },
          upsert: true
        }
      });
    });

    let imported = 0;
    if (ops.length > 0) {
      const result = await Price.bulkWrite(ops, { ordered: false });
      imported = (result.upsertedCount || 0) + (result.modifiedCount || 0);
    }

    await AuditLog.create({
      actor: req.user.id,
      action: 'DATA_IMPORT',
      target: `Price:${ops.length}_valid_${rejectedRows.length}_rejected`,
      ip: req.ip
    });

    return res.status(200).json({
      totalRows: rows.length,
      imported,
      rejectedCount: rejectedRows.length,
      rejectedRows
    });
  } catch (err) {
    return next(err);
  }
}
