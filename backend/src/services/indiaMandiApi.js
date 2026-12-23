const DEFAULT_BASE_URL = 'https://api.dharun.dev';
const SUPPORTED_STATES = ['Andhra Pradesh', 'Telangana'];

const STATE_NAME_MAP = {
  'andhra pradesh': 'Andhra Pradesh',
  ap: 'Andhra Pradesh',
  telangana: 'Telangana',
  ts: 'Telangana',
  tg: 'Telangana',
};

function normalizeStateName(raw) {
  const key = String(raw || '').trim().toLowerCase();
  return STATE_NAME_MAP[key] || null;
}

const TARGET_COMMODITY_MAP = {
  tomato: 'tomato',
  onion: 'onion',
  'dry chillies': 'chilli',
  'dry chilli': 'chilli',
  chilli: 'chilli',
  paddy: 'paddy',
  'paddy(common)': 'paddy',
  'paddy(dhan)(common)': 'paddy',
  'paddy(fine/superfine/grade a)': 'paddy',
  maize: 'maize',
  corn: 'maize',
};

function normalizeTargetCommodity(raw) {
  const key = String(raw || '').trim().toLowerCase();
  return TARGET_COMMODITY_MAP[key] || null;
}

async function fetchJsonWithRetry(url, headers, retries = 3, timeoutMs = 20000) {
  let lastErr;
  for (let i = 0; i < retries; i += 1) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const res = await fetch(url, { headers, signal: controller.signal });
      clearTimeout(timer);
      if (res.status === 429 || res.status >= 500) {
        throw new Error(`Provider HTTP ${res.status}`);
      }
      if (!res.ok) {
        const err = new Error(`Provider HTTP ${res.status}`);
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

function validateAndNormalizeRow(r, fetchedAt, metaSource, fallbackState = 'Andhra Pradesh') {
  const rawCrop = String(r.commodity || '').trim();
  const norm = normalizeTargetCommodity(rawCrop);
  if (!norm) return { skip: true };

  const minP = Number(r.min_price);
  const maxP = Number(r.max_price);
  const modP = Number(r.modal_price);
  const dt = new Date(r.date);
  if (Number.isNaN(dt.getTime()) || !(minP > 0) || !(maxP > 0) || !(modP > 0) || !(minP <= modP && modP <= maxP)) {
    return { rejected: true, reason: 'Invalid date or inconsistent min/modal/max prices', raw: r };
  }

  const originalState = String(r.state || fallbackState).trim();
  const state = normalizeStateName(originalState) || originalState;

  return {
    valid: true,
    record: {
      date: dt,
      arrivalDate: dt,
      state,
      originalState,
      district: String(r.district || '').trim(),
      market: String(r.market || '').trim(),
      commodity: norm,
      normalizedCommodity: norm,
      rawCommodity: rawCrop,
      variety: String(r.variety || 'Standard').trim(),
      grade: String(r.grade || 'FAQ').trim(),
      minPrice: minP,
      maxPrice: maxP,
      modalPrice: modP,
      priceUnit: 'INR/quintal',
      arrivals: null,
      arrivalQuantity: null,
      arrivalUnit: null,
      source: 'api.dharun.dev',
      sourceName: metaSource?.name || 'India Mandi API (api.dharun.dev)',
      sourceResourceId: 'v1/mandi',
      originalSourceDate: String(r.date),
      classification: 'SECONDARY_API',
      sourceClassification: 'SECONDARY_API',
      fetchedAt,
    },
  };
}

async function fetchStateMandiPrices({ state = 'Andhra Pradesh', commodity, district, market, date, limit = 1000 } = {}) {
  const baseUrl = (process.env.INDIA_API_BASE_URL || DEFAULT_BASE_URL).replace(/\/$/, '');
  const apiKey = (process.env.INDIA_API_KEY || '').trim();
  const headers = apiKey ? { 'X-API-Key': apiKey } : {};
  const targetState = normalizeStateName(state) || String(state || 'Andhra Pradesh').trim();

  const params = new URLSearchParams({
    state: targetState,
    limit: String(Math.min(1000, Math.max(1, Number(limit) || 1000))),
  });
  if (commodity) params.set('commodity', commodity);
  if (district) params.set('district', district);
  if (market) params.set('market', market);
  if (date) params.set('date', date);

  const url = `${baseUrl}/v1/mandi?${params.toString()}`;
  const payload = await fetchJsonWithRetry(url, headers);
  const rows = Array.isArray(payload.data) ? payload.data : [];
  const fetchedAt = new Date();

  const records = [];
  const rejected = [];
  for (const r of rows) {
    const res = validateAndNormalizeRow(r, fetchedAt, payload.meta?.source, targetState);
    if (res.valid) records.push(res.record);
    else if (res.rejected) rejected.push(res);
  }

  return {
    state: targetState,
    records,
    rejected,
    totalReturned: rows.length,
    meta: payload.meta || {},
    fetchedAt,
  };
}

async function fetchAndhraMandiPrices(opts = {}) {
  return fetchStateMandiPrices({ ...opts, state: 'Andhra Pradesh' });
}

module.exports = {
  SUPPORTED_STATES,
  normalizeStateName,
  normalizeTargetCommodity,
  fetchStateMandiPrices,
  fetchAndhraMandiPrices,
  validateAndNormalizeRow,
};
