const env = require('./config/env');
const { connectDb } = require('./config/db');
const { syncOpenMeteoWeather, syncDataGovPrices } = require('./jobs/liveSyncJob');
const { scheduleIndiaMandiSync } = require('./jobs/indiaMandiSyncJob');
const app = require('./app');

async function start() {
  await connectDb(env.mongodbUri);
  app.listen(env.port, () => {
    console.log(`AgriMarket server listening on port ${env.port}`);
  });

  const intervalHours = Math.max(1, Number(process.env.DATA_SYNC_INTERVAL_HOURS) || 24);
  const timer = setInterval(async () => {
    await syncOpenMeteoWeather();
    await syncDataGovPrices();
  }, intervalHours * 60 * 60 * 1000);
  timer.unref();
  scheduleIndiaMandiSync();
}

start().catch((err) => {
  console.error('Failed to start server:', err.message);
  process.exit(1);
});
