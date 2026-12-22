const env = require('./config/env');
const { connectDb } = require('./config/db');
const app = require('./app');

async function start() {
  await connectDb(env.mongodbUri);
  app.listen(env.port, () => {
    console.log(`AgriMarket server listening on port ${env.port}`);
  });
}

start().catch((err) => {
  console.error('Failed to start server:', err.message);
  process.exit(1);
});
