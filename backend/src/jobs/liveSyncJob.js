const fs = require('fs');
const { Price, Weather } = require('../models');

const DATAGOV_DAILY_RESOURCE = '9ef84268-d588-465a-a308-a864a43d0070';

const AP_DISTRICTS = [
  { district: 'Guntur', lat: 16.3067, lng: 80.4365 },
  { district: 'Annamayya', lat: 13.5503, lng: 78.5029 },
  { district: 'Kurnool', lat: 15.8281, lng: 78.0373 },
  { district: 'Nellore', lat: 14.4426, lng: 79.9865 },
  { district: 'Nizamabad', lat: 18.6725, lng: 78.0941 },
];

const TARGET_CROP_MAP = {
  tomato: 'tomato',
  onion: 'onion',
  'dry chillies': 'chilli',
  chilli: 'chilli',
  'paddy(common)': 'paddy',
  'paddy(fine/superfine/grade a)': 'paddy',
  'paddy(dhan)(common)': 'paddy',
  paddy: 'paddy',
  maize: 'maize',
};

const syncStatus = {
  lastSyncAt: null,
  lastSyncError: null,
  lastSyncedPrices: 0,
};

function getSyncStatus() {
  return { ...syncStatus };
}

function normalizeCommodity(raw) {
  const key = String(raw || '').trim().toLowerCase();
  return TARGET_CROP_MAP[key] || null;
}

function parseArrivalDate(rawDate) {
  const text = String(rawDate || '').trim();
  const slash = text.split('/');
  if (slash.length === 3) {
    return new Date(`${slash[2]}-${slash[1]}-${slash[0]}`);
  }
  return new Date(text);
}

async function fetchWithRetry(url, retries = 3, timeoutMs = 20000) {
  let lastErr;
  for (let i = 0; i < retries; i += 1) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const res = await fetch(url, { signal: controller.signal });
      clearTimeout(timer);
      if (res.status === 429 || res.status >= 500) {
        throw new Error(`HTTP ${res.status}`);
      }
      if (!res.ok) {
        const err = new Error(`HTTP ${res.status}`);
        err.nonRetryable = true;
        throw err;
      }
      return await res.json();
    } catch (err) {
      clearTimeout(timer);
      lastErr = err;
      if (err.nonRetryable) throw err;
      await new Promise((r) => setTimeout(r, 500 * 2 ** i));
    }
  }
  throw lastErr;
}

async function syncOpenMeteoWeather() {
  let synced = 0;
  const errors = [];

  for (const d of AP_DISTRICTS) {
    try {
      const url =
        `https://api.open-meteo.com/v1/forecast?latitude=${d.lat}&longitude=${d.lng}` +
        '&daily=temperature_2m_max,temperature_2m_min,precipitation_sum&timezone=Asia%2FKolkata&past_days=3&forecast_days=3';
      const json = await fetchWithRetry(url, 2, 15000);
      const times = json.daily?.time || [];
      const tMax = json.daily?.temperature_2m_max || [];
      const tMin = json.daily?.temperature_2m_min || [];
      const rain = json.daily?.precipitation_sum || [];

      for (let i = 0; i < times.length; i += 1) {
        const dt = new Date(times[i]);
        if (Number.isNaN(dt.getTime())) continue;
        await Weather.updateOne(
          { district: d.district, date: dt },
          {
            $set: {
              rainfallMm: Number(rain[i] ?? 0),
              tempMin: Number(tMin[i] ?? 0),
              tempMax: Number(tMax[i] ?? 0),
              source: 'open-meteo.com',
            },
          },
          { upsert: true }
        );
        synced += 1;
      }
    } catch (err) {
      errors.push({ district: d.district, error: err.message });
    }
  }

  return { source: 'open-meteo.com', synced, errors };
}

async function upsertOfficialPriceRecord(r, classification, sourceName) {
  const rawCrop = String(r.commodity || r.Commodity || '').trim();
  const normCrop = normalizeCommodity(rawCrop);
  if (!normCrop) return false;

  const minP = Number(r.min_price ?? r.Min_x0020_Price ?? r.Min_Price);
  const maxP = Number(r.max_price ?? r.Max_x0020_Price ?? r.Max_Price);
  const modP = Number(r.modal_price ?? r.Modal_x0020_Price ?? r.Modal_Price);
  const dt = parseArrivalDate(r.arrival_date ?? r.Arrival_Date);
  if (Number.isNaN(dt.getTime()) || !(minP > 0) || !(maxP > 0) || !(modP > 0)) return false;

  const doc = {
    date: dt,
    state: String(r.state || r.State || 'Andhra Pradesh').trim(),
    district: String(r.district || r.District || '').trim(),
    market: String(r.market || r.Market || '').trim(),
    commodity: normCrop,
    rawCommodity: rawCrop,
    variety: String(r.variety || r.Variety || 'Standard').trim(),
    grade: String(r.grade || r.Grade || 'FAQ').trim(),
    minPrice: minP,
    maxPrice: maxP,
    modalPrice: modP,
    priceUnit: 'INR/quintal',
    arrivals: null,
    source: sourceName,
    sourceResourceId: DATAGOV_DAILY_RESOURCE,
    classification,
    fetchedAt: new Date(),
  };

  await Price.updateOne(
    { market: doc.market, commodity: doc.commodity, variety: doc.variety, grade: doc.grade, date: doc.date },
    { $set: doc },
    { upsert: true }
  );
  return true;
}

async function syncDataGovPrices({ maxPages = 10, limit = 100 } = {}) {
  const apiKey = process.env.DATA_GOV_API_KEY;
  if (!apiKey) {
    const msg = 'DATA_GOV_API_KEY not set in environment';
    syncStatus.lastSyncError = msg;
    return { source: 'data.gov.in', skipped: true, reason: msg, synced: 0 };
  }

  let offset = 0;
  let totalFetched = 0;
  let synced = 0;

  try {
    for (let page = 0; page < maxPages; page += 1) {
      const url =
        `https://api.data.gov.in/resource/${DATAGOV_DAILY_RESOURCE}` +
        `?api-key=${encodeURIComponent(apiKey)}&format=json&offset=${offset}&limit=${limit}&filters[state]=Andhra%20Pradesh`;
      const json = await fetchWithRetry(url, 3, 20000);
      const records = json.records || [];
      totalFetched += records.length;

      for (const r of records) {
        if (await upsertOfficialPriceRecord(r, 'OFFICIAL_API', 'data.gov.in')) {
          synced += 1;
        }
      }

      if (records.length < limit) break;
      offset += limit;
    }

    syncStatus.lastSyncAt = new Date().toISOString();
    syncStatus.lastSyncError = null;
    syncStatus.lastSyncedPrices = synced;
    return { source: 'data.gov.in', resourceId: DATAGOV_DAILY_RESOURCE, synced, totalFetched };
  } catch (err) {
    syncStatus.lastSyncError = err.message;
    return { source: 'data.gov.in', synced, totalFetched, error: err.message };
  }
}

function parseCsvRow(line) {
  const out = [];
  let cur = '';
  let inQuotes = false;
  for (let i = 0; i < line.length; i += 1) {
    const ch = line[i];
    if (ch === '"') {
      inQuotes = !inQuotes;
    } else if (ch === ',' && !inQuotes) {
      out.push(cur.trim());
      cur = '';
    } else {
      cur += ch;
    }
  }
  out.push(cur.trim());
  return out;
}

async function importDataGovCsv(csvPath) {
  const lines = fs.readFileSync(csvPath, 'utf-8').trim().split(/\r?\n/);
  if (lines.length < 2) return { imported: 0, apRows: 0 };
  const headers = parseCsvRow(lines[0]);
  let apRows = 0;
  let imported = 0;

  for (let i = 1; i < lines.length; i += 1) {
    const cols = parseCsvRow(lines[i]);
    if (cols.length !== headers.length) continue;
    const row = Object.fromEntries(headers.map((h, idx) => [h, cols[idx]]));
    if (!String(row.State || '').toLowerCase().includes('andhra')) continue;
    apRows += 1;
    if (await upsertOfficialPriceRecord(row, 'OFFICIAL_CSV', 'data.gov.in_csv')) {
      imported += 1;
    }
  }
  syncStatus.lastSyncAt = new Date().toISOString();
  syncStatus.lastSyncedPrices = imported;
  return { apRows, imported, resourceId: DATAGOV_DAILY_RESOURCE };
}

module.exports = {
  DATAGOV_DAILY_RESOURCE,
  syncOpenMeteoWeather,
  syncDataGovPrices,
  importDataGovCsv,
  getSyncStatus,
  normalizeCommodity,
};
