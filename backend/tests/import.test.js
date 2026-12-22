const bcrypt = require('bcryptjs');
const request = require('supertest');
const { MongoMemoryServer } = require('mongodb-memory-server');
const { connectDb, disconnectDb } = require('../src/config/db');
const { User } = require('../src/models');
const app = require('../src/app');

let mongod;
let adminToken;

beforeAll(async () => {
  mongod = await MongoMemoryServer.create();
  await connectDb(mongod.getUri());
  const hash = await bcrypt.hash('Password123', 10);
  await User.create({
    name: 'Admin',
    phone: '9000000009',
    passwordHash: hash,
    role: 'admin',
    consentAt: new Date(),
  });
  const login = await request(app).post('/api/auth/login').send({
    phone: '9000000009',
    password: 'Password123',
  });
  adminToken = login.body.token;
});

afterAll(async () => {
  await disconnectDb();
  if (mongod) await mongod.stop();
});

describe('Phase 2: CSV Data Import', () => {
  test('rejects CSV with missing required columns (400)', async () => {
    const res = await request(app)
      .post('/api/admin/data/import')
      .set('Authorization', `Bearer ${adminToken}`)
      .attach('file', Buffer.from('date,market\n2026-12-01,Guntur\n'), {
        filename: 'bad.csv',
        contentType: 'text/csv',
      });
    expect(res.status).toBe(400);
    expect(res.body.fields.missingColumns).toBeDefined();
  });

  test('imports valid CSV, deduplicates repeats, and rejects invalid rows', async () => {
    const csv = [
      'date,state,district,market,commodity,variety,minPrice,maxPrice,modalPrice,arrivals,source',
      '2026-12-01,AP,Guntur,Guntur,chilli,Teja,14000,15000,14500,100,DEMO',
      '2026-12-01,AP,Guntur,Guntur,chilli,Teja,14000,15000,14500,100,DEMO',
      '2026-12-02,AP,Guntur,Guntur,chilli,Teja,-5,15000,14500,100,DEMO',
    ].join('\n');

    const res = await request(app)
      .post('/api/admin/data/import')
      .set('Authorization', `Bearer ${adminToken}`)
      .attach('file', Buffer.from(csv), { filename: 'prices.csv', contentType: 'text/csv' });

    expect(res.status).toBe(200);
    expect(res.body.inserted).toBe(1);
    expect(res.body.duplicates).toBe(1);
    expect(res.body.rejected.length).toBe(1);
  });

  test('GET /api/weather/latest returns weather list', async () => {
    const res = await request(app).get('/api/weather/latest');
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body.items)).toBe(true);
  });
});
