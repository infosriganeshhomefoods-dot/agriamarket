const bcrypt = require('bcryptjs');
const request = require('supertest');
const { MongoMemoryServer } = require('mongodb-memory-server');
const { connectDb, disconnectDb } = require('../src/config/db');
const { normalizeTargetCommodity, validateAndNormalizeRow } = require('../src/services/indiaMandiApi');
const { runIndiaMandiSync } = require('../src/jobs/indiaMandiSyncJob');
const { Price, User } = require('../src/models');
const app = require('../src/app');

let mongod;
let adminToken;
let farmerToken;

beforeAll(async () => {
  mongod = await MongoMemoryServer.create();
  await connectDb(mongod.getUri());

  const hash = await bcrypt.hash('Password123', 10);
  await User.create({
    name: 'Admin',
    phone: '9000000055',
    passwordHash: hash,
    role: 'admin',
    consentAt: new Date(),
  });
  const aLogin = await request(app).post('/api/auth/login').send({
    phone: '9000000055',
    password: 'Password123',
  });
  adminToken = aLogin.body.token;

  const fReg = await request(app).post('/api/auth/register').send({
    name: 'Farmer',
    phone: '9111111155',
    password: 'Password123',
    role: 'farmer',
    consent: true,
  });
  farmerToken = fReg.body.token;
});

afterAll(async () => {
  await disconnectDb();
  if (mongod) await mongod.stop();
});

describe('India Mandi API & /api/mandi/* endpoints', () => {
  test('normalizes all 5 target commodities and validates prices', () => {
    expect(normalizeTargetCommodity('Tomato')).toBe('tomato');
    expect(normalizeTargetCommodity('Onion')).toBe('onion');
    expect(normalizeTargetCommodity('Dry Chillies')).toBe('chilli');
    expect(normalizeTargetCommodity('Paddy(Common)')).toBe('paddy');
    expect(normalizeTargetCommodity('Corn')).toBe('maize');

    const bad = validateAndNormalizeRow(
      { date: '2026-12-22', market: 'Guntur', commodity: 'Tomato', min_price: 3000, max_price: 2000, modal_price: 2500 },
      new Date(),
      {}
    );
    expect(bad.rejected).toBe(true);
  });

  test('sync persists SECONDARY_API without overwriting OFFICIAL_CSV and serves /api/mandi/*', async () => {
    await Price.create({
      date: new Date('2026-12-22'),
      state: 'Andhra Pradesh',
      district: 'Alluri Sitharama Raju',
      market: 'Chintapally APMC',
      commodity: 'paddy',
      variety: 'Paddy',
      grade: 'FAQ',
      minPrice: 2300,
      maxPrice: 2500,
      modalPrice: 2400,
      source: 'data.gov.in_csv',
      classification: 'OFFICIAL_CSV',
    });

    const origFetch = global.fetch;
    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({
        data: [
          {
            date: '2026-12-22',
            state: 'Andhra Pradesh',
            district: 'Alluri Sitharama Raju',
            market: 'Chintapally APMC',
            commodity: 'Paddy(Common)',
            variety: 'Paddy',
            grade: 'FAQ',
            min_price: 9999,
            max_price: 9999,
            modal_price: 9999,
          },
          {
            date: '2026-12-22',
            state: 'Andhra Pradesh',
            district: 'Annamayya',
            market: 'Madanapalle',
            commodity: 'Tomato',
            variety: 'Local',
            grade: 'FAQ',
            min_price: 1800,
            max_price: 2400,
            modal_price: 2100,
          },
        ],
        meta: { source: { name: 'India Mandi API' } },
      }),
    });

    const syncRes = await runIndiaMandiSync({ date: '2026-12-22' });
    global.fetch = origFetch;

    expect(syncRes.ok).toBe(true);
    expect(syncRes.imported).toBe(1);
    expect(syncRes.duplicatesSkipped).toBe(1);

    const officialPaddy = await Price.findOne({ market: 'Chintapally APMC', commodity: 'paddy' });
    expect(officialPaddy.modalPrice).toBe(2400);
    expect(officialPaddy.classification).toBe('OFFICIAL_CSV');

    const latest = await request(app).get('/api/mandi/latest');
    expect(latest.status).toBe(200);
    expect(latest.body.items.length).toBe(2);

    const summary = await request(app).get('/api/mandi/summary');
    expect(summary.status).toBe(200);
    expect(summary.body.totalMarkets).toBe(2);

    const unauthSync = await request(app)
      .post('/api/mandi/sync')
      .set('Authorization', `Bearer ${farmerToken}`);
    expect(unauthSync.status).toBe(403);

    const statusRes = await request(app).get('/api/mandi/sync/status');
    expect(statusRes.status).toBe(200);
    expect(statusRes.body.intervalHours).toBe(3);
  });
});
