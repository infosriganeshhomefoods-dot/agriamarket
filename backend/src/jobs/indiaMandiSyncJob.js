const { Price } = require('../models');
const { fetchAndhraMandiPrices } = require('../services/indiaMandiApi');

let isRunning = false;

const syncState = {
  lastSyncAt: null,
  lastSuccessfulSyncAt: null,
  nextScheduledSyncAt: null,
  lastSourceDate: null,
  apiConnected: false,
  recordsFetched: 0,
  recordsImported: 0,
  recordsUpdated: 0,
  duplicatesSkipped: 0,
  recordsRejected: 0,
  lastError: null,
};

function getIndiaMandiSyncStatus() {
  return {
    ...syncState,
    authConfigured: Boolean((process.env.INDIA_API_KEY || '').trim()),
    intervalHours: Math.max(1, Number(process.env.INDIA_MANDI_SYNC_INTERVAL_HOURS) || 3),
    isRunning,
  };
}

function recentDatesIso(days = 4) {
  const out = [];
  for (let i = 0; i < days; i += 1) {
    const d = new Date(Date.now() - i * 86400000);
    out.push(d.toISOString().slice(0, 10));
  }
  return out;
}

async function runIndiaMandiSync({ date } = {}) {
  if (isRunning) {
    return { skipped: true, reason: 'Sync already in progress', status: getIndiaMandiSyncStatus() };
  }
  isRunning = true;
  syncState.lastSyncAt = new Date().toISOString();

  try {
    let result = await fetchAndhraMandiPrices({ date, limit: 1000 });
    // If default today has 0 rows (e.g. before morning Agmarknet publish), check recent 3 days
    if (!date && result.totalReturned === 0) {
      for (const candidate of recentDatesIso(4).slice(1)) {
        const probe = await fetchAndhraMandiPrices({ date: candidate, limit: 1000 });
        if (probe.totalReturned > 0) {
          result = probe;
          break;
        }
      }
    }

    let imported = 0;
    let updated = 0;
    let duplicatesSkipped = 0;

    for (const rec of result.records) {
      const key = {
        market: rec.market,
        commodity: rec.commodity,
        variety: rec.variety,
        grade: rec.grade,
        date: rec.date,
      };
      const existing = await Price.findOne(key);
      if (existing && ['OFFICIAL_API', 'OFFICIAL_CSV'].includes(existing.classification)) {
        // Never overwrite official records with secondary-provider records
        duplicatesSkipped += 1;
        continue;
      }
      if (existing) {
        await Price.updateOne({ _id: existing._id }, { $set: rec });
        updated += 1;
      } else {
        await Price.create(rec);
        imported += 1;
      }
    }

    const latestSourceDate = result.records[0]?.originalSourceDate || syncState.lastSourceDate;
    syncState.lastSuccessfulSyncAt = new Date().toISOString();
    syncState.lastSourceDate = latestSourceDate;
    syncState.apiConnected = true;
    syncState.recordsFetched = result.totalReturned;
    syncState.recordsImported = imported;
    syncState.recordsUpdated = updated;
    syncState.duplicatesSkipped = duplicatesSkipped;
    syncState.recordsRejected = result.rejected.length;
    syncState.lastError = null;

    return {
      ok: true,
      fetched: result.totalReturned,
      targetRecords: result.records.length,
      imported,
      updated,
      duplicatesSkipped,
      rejected: result.rejected.length,
      sourceDate: latestSourceDate,
    };
  } catch (err) {
    syncState.apiConnected = false;
    syncState.lastError = err.message;
    return { ok: false, error: err.message };
  } finally {
    isRunning = false;
  }
}

function scheduleIndiaMandiSync() {
  const hours = Math.max(1, Number(process.env.INDIA_MANDI_SYNC_INTERVAL_HOURS) || 3);
  const ms = hours * 60 * 60 * 1000;
  syncState.nextScheduledSyncAt = new Date(Date.now() + ms).toISOString();
  const timer = setInterval(async () => {
    await runIndiaMandiSync();
    syncState.nextScheduledSyncAt = new Date(Date.now() + ms).toISOString();
  }, ms);
  timer.unref();
  return timer;
}

module.exports = {
  runIndiaMandiSync,
  scheduleIndiaMandiSync,
  getIndiaMandiSyncStatus,
};
