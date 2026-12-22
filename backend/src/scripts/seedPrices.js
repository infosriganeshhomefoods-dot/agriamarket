const fs = require('fs');
const path = require('path');
const env = require('../config/env');
const { connectDb, disconnectDb } = require('../config/db');
const { Price } = require('../models');

async function seedPrices() {
  const csvPath = path.resolve(__dirname, '../../../data/clean/merged_prices.csv');
  const lines = fs.readFileSync(csvPath, 'utf-8').trim().split(/\r?\n/).slice(1);
  await connectDb(env.mongodbUri);

  let upserted = 0;
  for (const line of lines) {
    const c = line.split(',');
    const doc = {
      date: new Date(c[0]),
      state: c[1],
      district: c[2],
      market: c[3],
      commodity: c[4],
      variety: c[5] || 'Standard',
      minPrice: Number(c[6]),
      maxPrice: Number(c[7]),
      modalPrice: Number(c[8]),
      arrivals: Number(c[9]),
      source: c[10] || 'DEMO',
    };
    const res = await Price.updateOne(
      { market: doc.market, commodity: doc.commodity, variety: doc.variety, date: doc.date },
      { $setOnInsert: doc },
      { upsert: true }
    );
    if (res.upsertedCount > 0) upserted += 1;
  }

  console.log(`Processed ${lines.length} rows (${upserted} newly inserted)`);
  await disconnectDb();
}

seedPrices().catch((err) => {
  console.error(err.message);
  process.exit(1);
});
