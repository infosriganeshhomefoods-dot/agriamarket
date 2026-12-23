/* Backfill the provider's rolling 30-day window for Andhra Pradesh and Telangana.
 * Usage (from backend/): node scripts/backfillIndiaMandi.js [days]
 * Reuses runIndiaMandiSync, so validation, dedupe and OFFICIAL_* protection are identical
 * to the scheduled job.
 */
require('dotenv').config();
const { connectDb, disconnectDb } = require('../src/config/db');
const { runIndiaMandiSync } = require('../src/jobs/indiaMandiSyncJob');

async function main() {
  const days = Math.min(30, Math.max(1, Number(process.argv[2]) || 30));
  await connectDb(process.env.MONGODB_URI);
  const totals = { fetched: 0, imported: 0, updated: 0, rejected: 0, skippedOfficial: 0 };
  const perDay = [];
  for (let i = 0; i < days; i += 1) {
    const date = new Date(Date.now() - i * 86400000).toISOString().slice(0, 10);
    const res = await runIndiaMandiSync({ date });
    const ap = res.byState?.['Andhra Pradesh'] || {};
    const tg = res.byState?.Telangana || {};
    perDay.push({ date, ap: ap.targetRecords || 0, tg: tg.targetRecords || 0, errors: res.errors || [] });
    totals.fetched += res.fetched || 0;
    totals.imported += res.imported || 0;
    totals.updated += res.updated || 0;
    totals.rejected += res.rejected || 0;
    totals.skippedOfficial += res.duplicatesSkipped || 0;
  }
  console.log(JSON.stringify({ days, totals, perDay }, null, 2));
  await disconnectDb();
}

main().catch((err) => {
  console.error(err.message);
  process.exit(1);
});
