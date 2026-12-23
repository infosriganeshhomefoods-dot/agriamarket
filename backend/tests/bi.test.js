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
      date: new Date('2026-12-22'),
      state: 'Andhra Pradesh',
      district: 'Guntur',
      market: 'Guntur',
      commodity: 'chilli',
      variety: 'Teja',
      grade: 'FAQ',
      minPrice: 14000,
      maxPrice: 16000,
      modalPrice: 15000,
      source: 'data.gov.in_csv',
      classification: 'OFFICIAL_CSV',
    },
    {
      date: new Date('2026-12-22'),
      state: 'Telangana',
      district: 'Warangal',
      market: 'Warangal',
      commodity: 'maize',
      variety: 'Local',
      grade: 'FAQ',
      minPrice: 2000,
      maxPrice: 2200,
      modalPrice: 2100,
      source: 'demo_seed',
      classification: 'DEMO',
    },
  ]);
});

afterAll(async () => {
  await disconnectDb();
  if (mongod) await mongod.stop();
});

describe('Power BI analytics /api/bi/* endpoints', () => {
  test('lists exported star-schema tables and exports DimCrop CSV', async () => {
    const res = await request(app).get('/api/bi/tables');
    expect(res.status).toBe(200);
    expect(res.body.tables.some((t) => t.name === 'DimCrop')).toBe(true);

    const csvRes = await request(app).get('/api/bi/export/DimCrop');
    expect(csvRes.status).toBe(200);
    expect(csvRes.text).toContain('NormalizedCrop');

    const badRes = await request(app).get('/api/bi/export/NotATable');
    expect(badRes.status).toBe(404);
  });

  test('returns data-quality breakdown and excludes DEMO from /api/bi/summary', async () => {
    const dq = await request(app).get('/api/bi/data-quality');
    expect(dq.status).toBe(200);
    expect(dq.body.demoExcludedFromAnalytics).toBe(true);

    const sum = await request(app).get('/api/bi/summary');
    expect(sum.status).toBe(200);
    expect(sum.body.totalRecords).toBe(1);
    expect(sum.body.states).toEqual(['Andhra Pradesh']);
  });
});
