const bcrypt = require('bcryptjs');
const request = require('supertest');
const { MongoMemoryServer } = require('mongodb-memory-server');
const { connectDb, disconnectDb } = require('../src/config/db');
const { normalizeStateName, normalizeTargetCommodity, validateAndNormalizeRow } = require('../src/services/indiaMandiApi');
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

    const syncRes = await runIndiaMandiSync({ date: '2026-12-22', states: ['Andhra Pradesh'] });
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

  test('supports multi-state sync (AP + Telangana), state filtering, and independent state failure resilience', async () => {
    expect(normalizeStateName('ap')).toBe('Andhra Pradesh');
    expect(normalizeStateName('ts')).toBe('Telangana');
    expect(normalizeStateName('Telangana')).toBe('Telangana');

    const origFetch = global.fetch;
    global.fetch = jest.fn().mockImplementation(async (url) => {
      if (String(url).includes('Telangana')) {
        return {
          ok: true,
          status: 200,
          json: async () => ({
            data: [
              {
                date: '2026-12-23',
                state: 'Telangana',
                district: 'Bhadradri Kothagudem',
                market: 'Bhadrachalam APMC',
                commodity: 'Paddy(Fine/Superfine/Grade A)',
                variety: 'Samba Masuri',
                grade: 'FAQ',
                min_price: 3400,
                max_price: 3600,
                modal_price: 3500,
              },
            ],
            meta: { source: { name: 'India Mandi API' } },
          }),
        };
      }
      return {
        ok: true,
        status: 200,
        json: async () => ({
          data: [
            {
              date: '2026-12-23',
              state: 'Andhra Pradesh',
              district: 'Guntur',
              market: 'Guntur',
              commodity: 'Dry Chillies',
              variety: 'Teja',
              grade: 'FAQ',
              min_price: 14000,
              max_price: 16500,
              modal_price: 15200,
            },
          ],
          meta: { source: { name: 'India Mandi API' } },
        }),
      };
    });

    const multiRes = await runIndiaMandiSync({ date: '2026-12-23' });
    expect(multiRes.ok).toBe(true);
    expect(multiRes.byState['Andhra Pradesh'].imported).toBe(1);
    expect(multiRes.byState.Telangana.imported).toBe(1);

    const tgPrices = await request(app).get('/api/mandi/prices?state=Telangana');
    expect(tgPrices.status).toBe(200);
    expect(tgPrices.body.items.every((r) => r.state === 'Telangana')).toBe(true);

    const allPrices = await request(app).get('/api/mandi/prices?state=all');
    expect(allPrices.status).toBe(200);
    expect(allPrices.body.items.some((r) => r.state === 'Telangana')).toBe(true);
    expect(allPrices.body.items.some((r) => r.state === 'Andhra Pradesh')).toBe(true);

    const cmpRes = await request(app).get('/api/mandi/compare?state=all');
    expect(cmpRes.status).toBe(200);
    expect(Array.isArray(cmpRes.body.stateComparison)).toBe(true);
    expect(cmpRes.body.stateComparison.length).toBeGreaterThanOrEqual(2);

    const sumRes = await request(app).get('/api/mandi/summary?state=all');
    expect(sumRes.status).toBe(200);
    expect(sumRes.body.districtCountByState.Telangana).toBeGreaterThanOrEqual(1);
    expect(sumRes.body.districtCountByState['Andhra Pradesh']).toBeGreaterThanOrEqual(1);

    const seaRes = await request(app).get('/api/mandi/seasonality?state=all');
    expect(seaRes.status).toBe(200);
    expect(Array.isArray(seaRes.body.items)).toBe(true);
    expect(seaRes.body.items.length).toBeGreaterThanOrEqual(1);

    // Partial failure: Telangana returns 404 (non-retryable), AP succeeds
    global.fetch = jest.fn().mockImplementation(async (url) => {
      if (String(url).includes('Telangana')) {
        return { ok: false, status: 404, json: async () => ({}) };
      }
      return {
        ok: true,
        status: 200,
        json: async () => ({ data: [], meta: {} }),
      };
    });

    const partialRes = await runIndiaMandiSync({ date: '2026-12-23' });
    global.fetch = origFetch;
    expect(partialRes.ok).toBe(true);
    expect(partialRes.byState['Andhra Pradesh'].ok).toBe(true);
    expect(partialRes.byState.Telangana.ok).toBe(false);
    expect(partialRes.byState.Telangana.error).toContain('404');
  });
});
