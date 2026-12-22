const { Price, Weather } = require('../models');

const AP_DISTRICTS = [
  { district: 'Guntur', lat: 16.3067, lng: 80.4365 },
  { district: 'Annamayya', lat: 13.5503, lng: 78.5029 },
  { district: 'Kurnool', lat: 15.8281, lng: 78.0373 },
  { district: 'Nellore', lat: 14.4426, lng: 79.9865 },
  { district: 'Nizamabad', lat: 18.6725, lng: 78.0941 },
];

async function syncOpenMeteoWeather() {
  let synced = 0;
  const errors = [];

  for (const d of AP_DISTRICTS) {
    try {
      const url =
        `https://api.open-meteo.com/v1/forecast?latitude=${d.lat}&longitude=${d.lng}` +
        '&daily=temperature_2m_max,temperature_2m_min,precipitation_sum&timezone=Asia%2FKolkata&past_days=3&forecast_days=3';
      const res = await fetch(url);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = await res.json();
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

async function syncDataGovPrices() {
  const apiKey = process.env.DATA_GOV_API_KEY;
  if (!apiKey) {
    return {
      source: 'data.gov.in',
      skipped: true,
      reason: 'DATA_GOV_API_KEY not set in backend/.env',
      synced: 0,
    };
  }

  const url =
    `https://api.data.gov.in/resource/9ef84268-d588-465a-a308-a864a43d0070` +
    `?api-key=${encodeURIComponent(apiKey)}&format=json&limit=100&filters[state]=Andhra%20Pradesh`;
  const res = await fetch(url);
  if (!res.ok) {
    return { source: 'data.gov.in', synced: 0, error: `HTTP ${res.status}` };
  }
  const json = await res.json();
  const records = json.records || [];
  let synced = 0;

  for (const r of records) {
    const minP = Number(r.min_price);
    const maxP = Number(r.max_price);
    const modP = Number(r.modal_price);
    const parts = String(r.arrival_date || '').split('/');
    const dt = parts.length === 3 ? new Date(`${parts[2]}-${parts[1]}-${parts[0]}`) : new Date(r.arrival_date);
    if (Number.isNaN(dt.getTime()) || !(minP > 0) || !(maxP > 0) || !(modP > 0)) continue;

    await Price.updateOne(
      {
        market: String(r.market || '').trim(),
        commodity: String(r.commodity || '').trim().toLowerCase(),
        variety: String(r.variety || 'Standard').trim(),
        date: dt,
      },
      {
        $set: {
          state: String(r.state || 'Andhra Pradesh').trim(),
          district: String(r.district || '').trim(),
          minPrice: minP,
          maxPrice: maxP,
          modalPrice: modP,
          arrivals: 0,
          source: 'data.gov.in',
        },
      },
      { upsert: true }
    );
    synced += 1;
  }

  return { source: 'data.gov.in', synced, totalFetched: records.length };
}

module.exports = { syncOpenMeteoWeather, syncDataGovPrices };
