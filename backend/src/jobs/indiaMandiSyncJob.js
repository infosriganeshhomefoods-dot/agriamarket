const { Price } = require('../models');
const { SUPPORTED_STATES, fetchStateMandiPrices } = require('../services/indiaMandiApi');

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
  byState: {},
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

async function syncSingleState(state, date) {
  let result = await fetchStateMandiPrices({ state, date, limit: 1000 });
  if (!date && result.totalReturned === 0) {
    for (const candidate of recentDatesIso(4).slice(1)) {
      const probe = await fetchStateMandiPrices({ state, date: candidate, limit: 1000 });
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

  return {
    ok: true,
    state,
    fetched: result.totalReturned,
    targetRecords: result.records.length,
    imported,
    updated,
    duplicatesSkipped,
    rejected: result.rejected.length,
    sourceDate: result.records[0]?.originalSourceDate || null,
    error: null,
  };
}

async function runIndiaMandiSync({ date, states = SUPPORTED_STATES } = {}) {
  if (isRunning) {
    return { skipped: true, reason: 'Sync already in progress', status: getIndiaMandiSyncStatus() };
  }
  isRunning = true;
  syncState.lastSyncAt = new Date().toISOString();

  try {
    const byState = {};
    const errors = [];
    let totalFetched = 0;
    let totalTarget = 0;
    let totalImported = 0;
    let totalUpdated = 0;
    let totalSkipped = 0;
    let totalRejected = 0;
    let latestSourceDate = syncState.lastSourceDate;
    let anySuccess = false;

    for (const st of states) {
      try {
        const sRes = await syncSingleState(st, date);
        byState[st] = sRes;
        anySuccess = true;
        totalFetched += sRes.fetched;
        totalTarget += sRes.targetRecords;
        totalImported += sRes.imported;
        totalUpdated += sRes.updated;
        totalSkipped += sRes.duplicatesSkipped;
        totalRejected += sRes.rejected;
        if (sRes.sourceDate && (!latestSourceDate || sRes.sourceDate > latestSourceDate)) {
          latestSourceDate = sRes.sourceDate;
        }
      } catch (err) {
        byState[st] = {
          ok: false,
          state: st,
          fetched: 0,
          targetRecords: 0,
          imported: 0,
          updated: 0,
          duplicatesSkipped: 0,
          rejected: 0,
          sourceDate: null,
          error: err.message,
        };
        errors.push(`${st}: ${err.message}`);
      }
    }

    syncState.byState = byState;
    syncState.apiConnected = anySuccess;
    syncState.recordsFetched = totalFetched;
    syncState.recordsImported = totalImported;
    syncState.recordsUpdated = totalUpdated;
    syncState.duplicatesSkipped = totalSkipped;
    syncState.recordsRejected = totalRejected;
    syncState.lastSourceDate = latestSourceDate;
    syncState.lastError = errors.length > 0 ? errors.join('; ') : null;
    if (anySuccess) {
      syncState.lastSuccessfulSyncAt = new Date().toISOString();
    }

    return {
      ok: anySuccess,
      fetched: totalFetched,
      targetRecords: totalTarget,
      imported: totalImported,
      updated: totalUpdated,
      duplicatesSkipped: totalSkipped,
      rejected: totalRejected,
      sourceDate: latestSourceDate,
      byState,
      errors,
    };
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
