const request = require('supertest');
const { MongoMemoryServer } = require('mongodb-memory-server');
const { connectDb, disconnectDb } = require('../src/config/db');
const { Price } = require('../src/models');
const app = require('../src/app');

let mongod;

beforeAll(async () => {
  mongod = await MongoMemoryServer.create();
  await connectDb(mongod.getUri());
  await Price.create([
    {
      date: new Date('2026-12-23'),
      state: 'Andhra Pradesh',
      district: 'Chittoor',
      market: 'Madanapalle',
      commodity: 'tomato',
      variety: 'Local',
      grade: 'FAQ',
      minPrice: 2000,
      maxPrice: 2800,
      modalPrice: 2600,
      source: 'api.dharun.dev',
      classification: 'SECONDARY_API',
    },
    {
      date: new Date('2026-12-23'),
      state: 'Andhra Pradesh',
      district: 'Guntur',
      market: 'Guntur',
      commodity: 'tomato',
      variety: 'Local',
      grade: 'FAQ',
      minPrice: 1800,
      maxPrice: 2200,
      modalPrice: 2000,
      source: 'api.dharun.dev',
      classification: 'SECONDARY_API',
    },
  ]);
});

afterAll(async () => {
  await disconnectDb();
  if (mongod) await mongod.stop();
});

describe('Price Alerts & Best Mandis API', () => {
  test('ranks top paying mandis and evaluates price alerts', async () => {
    const best = await request(app).get('/api/mandi/best-mandis?commodity=tomato&state=Andhra%20Pradesh');
    expect(best.status).toBe(200);
    expect(best.body.items[0].market).toBe('Madanapalle');
    expect(best.body.items[0].spreadAboveAvg).toBe(300);

    const createRes = await request(app)
      .post('/api/alerts')
      .send({ state: 'Andhra Pradesh', commodity: 'tomato', targetPrice: 2500, direction: 'above' });
    expect(createRes.status).toBe(201);

    const listRes = await request(app).get('/api/alerts');
    expect(listRes.status).toBe(200);
    expect(listRes.body.items[0].triggered).toBe(true);
    expect(listRes.body.items[0].currentPrice).toBe(2600);

    const delRes = await request(app).delete(`/api/alerts/${createRes.body._id}`);
    expect(delRes.status).toBe(200);
  });
});
