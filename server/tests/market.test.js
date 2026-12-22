import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import request from 'supertest';
import app from '../src/app.js';
import User from '../src/models/User.js';
import Price from '../src/models/Price.js';
import AuditLog from '../src/models/AuditLog.js';
import { seedAdmin } from '../src/utils/seedAdmin.js';
import { computeSupplyIndex, classifyDemandSupply } from '../src/utils/signals.js';
import { runDailyDataJob } from '../src/jobs/dailyDataJob.js';

let mongoServer;

beforeAll(async () => {
  process.env.JWT_SECRET = 'test-jwt-secret-at-least-32-chars-long';
  mongoServer = await MongoMemoryServer.create();
  await mongoose.connect(mongoServer.getUri());
});

afterAll(async () => {
  await mongoose.disconnect();
  if (mongoServer) {
    await mongoServer.stop();
  }
});

beforeEach(async () => {
  await Promise.all([User.deleteMany({}), Price.deleteMany({}), AuditLog.deleteMany({})]);
});

describe('Signals unit tests', () => {
  it('handles division by zero and missing values', () => {
    expect(computeSupplyIndex(100, 0)).toBeNull();
    expect(computeSupplyIndex(-10, 50)).toBeNull();
    expect(computeSupplyIndex(130, 100)).toBe(1.3);
    expect(classifyDemandSupply(1.3, -5).arrivalsLevel).toBe('high');
    expect(classifyDemandSupply(1.3, -5).signal).toContain('Oversupply');
    expect(classifyDemandSupply(null, 5).insufficientHistory).toBe(true);
  });
});

describe('Market & Admin Data APIs', () => {
  it('handles empty meta/crops and compare cleanly', async () => {
    const meta = await request(app).get('/api/meta/crops');
    expect(meta.status).toBe(200);
    expect(meta.body.supportedCrops).toContain('Tomato');
    expect(meta.body.crops).toEqual([]);

    const cmp = await request(app).get('/api/prices/compare?crop=Tomato');
    expect(cmp.status).toBe(200);
    expect(cmp.body.items).toEqual([]);
  });

  it('returns 404 on unknown crop for history and signals', async () => {
    const hist = await request(app).get('/api/prices/history?crop=DragonFruit');
    expect(hist.status).toBe(404);

    const sig = await request(app).get('/api/prices/signals?crop=DragonFruit');
    expect(sig.status).toBe(404);
  });

  it('imports CSV as admin, rejects bad columns/non-admin, and serves history/compare/signals', async () => {
    await seedAdmin({ name: 'Admin', phone: '9000000002', password: 'adminPassword123' });
    const adminLogin = await request(app)
      .post('/api/auth/login')
      .send({ phone: '9000000002', password: 'adminPassword123' });
    const adminToken = adminLogin.body.token;

    await request(app).post('/api/auth/register').send({
      name: 'Farmer One',
      phone: '9876543222',
      password: 'password123',
      role: 'farmer',
      consent: true
    });
    const farmerLogin = await request(app)
      .post('/api/auth/login')
      .send({ phone: '9876543222', password: 'password123' });

    const forbidden = await request(app)
      .post('/api/admin/data/import')
      .set('Authorization', `Bearer ${farmerLogin.body.token}`)
      .attach('file', Buffer.from('date,market,commodity,modal_price\n'), 'demo.csv');
    expect(forbidden.status).toBe(403);

    const badCols = await request(app)
      .post('/api/admin/data/import')
      .set('Authorization', `Bearer ${adminToken}`)
      .attach('file', Buffer.from('foo,bar\n1,2\n'), 'bad.csv');
    expect(badCols.status).toBe(400);

    const demoCsv = [
      'date,market,commodity,variety,min_price,max_price,modal_price,arrivals,source',
      '2025-12-01,Madanapalle,Tomato,Local,1800,2200,2000,100,DEMO',
      '2025-12-02,Madanapalle,Tomato,Local,1850,2250,2050,110,DEMO',
      '2025-12-03,Madanapalle,Tomato,Local,1900,2300,2100,120,DEMO',
      '2025-12-04,Madanapalle,Tomato,Local,1750,2150,1950,130,DEMO',
      '2025-12-05,Madanapalle,Tomato,Local,1700,2100,1900,140,DEMO',
      '2025-12-06,Madanapalle,Tomato,Local,1650,2050,1850,150,DEMO',
      '2025-12-07,Madanapalle,Tomato,Local,1600,2000,1800,160,DEMO',
      '2025-12-07,Kurnool,Tomato,Local,1700,2100,1900,90,DEMO',
      '2025-12-07,Madanapalle,Tomato,Local,0,0,0,10,DEMO'
    ].join('\n');

    const imp = await request(app)
      .post('/api/admin/data/import')
      .set('Authorization', `Bearer ${adminToken}`)
      .attach('file', Buffer.from(demoCsv), 'demo.csv');
    expect(imp.status).toBe(200);
    expect(imp.body.imported).toBe(8);
    expect(imp.body.rejectedCount).toBe(1);

    const hist = await request(app).get('/api/prices/history?crop=Tomato&market=Madanapalle');
    expect(hist.status).toBe(200);
    expect(hist.body.items).toHaveLength(7);

    const cmp = await request(app).get('/api/prices/compare?crop=Tomato&date=2025-12-07');
    expect(cmp.status).toBe(200);
    expect(cmp.body.items).toHaveLength(2);

    const sig = await request(app).get('/api/prices/signals?crop=Tomato&market=Madanapalle');
    expect(sig.status).toBe(200);
    expect(sig.body.insufficientHistory).toBe(false);
    expect(sig.body.supplyIndex).toBe(1);

    const sigShort = await request(app).get('/api/prices/signals?crop=Tomato&market=Kurnool');
    expect(sigShort.status).toBe(200);
    expect(sigShort.body.insufficientHistory).toBe(true);
  });

  it('logs daily data job runs in AuditLog', async () => {
    const log = await runDailyDataJob({
      fetcher: async () => ({ fetched: 5, inserted: 5, rejected: 0 })
    });
    expect(log.status).toBe('success');
    const saved = await AuditLog.findOne({ action: 'DAILY_DATA_JOB' });
    expect(saved).toBeTruthy();
  });
});
