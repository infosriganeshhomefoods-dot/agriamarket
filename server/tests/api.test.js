const bcrypt = require('bcryptjs');
const request = require('supertest');
const { MongoMemoryServer } = require('mongodb-memory-server');
const { connectDb, disconnectDb } = require('../src/config/db');
const { User, Guidance, CropRule } = require('../src/models');
const app = require('../src/app');

let mongod;
let farmerToken;
let farmer2Token;
let buyerToken;
let adminToken;
let buyerId;

beforeAll(async () => {
  mongod = await MongoMemoryServer.create();
  await connectDb(mongod.getUri());

  const hash = await bcrypt.hash('Password123', 10);
  await User.create({
    name: 'Admin User',
    phone: '9000000001',
    passwordHash: hash,
    role: 'admin',
    consentAt: new Date(),
  });

  const f1 = await request(app).post('/api/auth/register').send({
    name: 'Farmer One',
    phone: '9111111111',
    password: 'Password123',
    role: 'farmer',
    consent: true,
  });
  farmerToken = f1.body.token;

  const f2 = await request(app).post('/api/auth/register').send({
    name: 'Farmer Two',
    phone: '9222222222',
    password: 'Password123',
    role: 'farmer',
    consent: true,
  });
  farmer2Token = f2.body.token;

  const b1 = await request(app).post('/api/auth/register').send({
    name: 'Buyer One',
    phone: '9333333333',
    password: 'Password123',
    role: 'buyer',
    consent: true,
  });
  buyerToken = b1.body.token;

  const a1 = await request(app).post('/api/auth/login').send({
    phone: '9000000001',
    password: 'Password123',
  });
  adminToken = a1.body.token;
});

afterAll(async () => {
  await disconnectDb();
  if (mongod) await mongod.stop();
});

describe('Acceptance Tests (T4-T18)', () => {
  test('T4: unsupported crop price history returns 404', async () => {
    const res = await request(app).get('/api/prices/history?crop=saffron');
    expect(res.status).toBe(404);
  });

  test('T5: PDF uploaded as leaf image is rejected with 400', async () => {
    const res = await request(app)
      .post('/api/health/leaf')
      .set('Authorization', `Bearer ${farmerToken}`)
      .field('crop', 'chilli')
      .attach('image', Buffer.from('%PDF-1.4'), { filename: 'leaf.pdf', contentType: 'application/pdf' });
    expect(res.status).toBe(400);
  });

  test('T7: 3 year old soil report triggers retestWarning', async () => {
    const oldDate = new Date(Date.now() - 3 * 365 * 24 * 60 * 60 * 1000).toISOString();
    const res = await request(app)
      .post('/api/health/soil')
      .set('Authorization', `Bearer ${farmerToken}`)
      .send({ testDate: oldDate, values: { ph: 6.5 } });
    expect(res.status).toBe(201);
    expect(res.body.retestWarning).toBe(true);
  });

  test('T9-T12: unverified buyer blocked, admin verifies, phone hidden until accepted, double accept 409', async () => {
    const buyerProfile = await request(app)
      .post('/api/buyers')
      .set('Authorization', `Bearer ${buyerToken}`)
      .send({ company: 'Deccan Spices', cropsWanted: ['chilli'] });
    expect(buyerProfile.status).toBe(201);
    buyerId = buyerProfile.body._id;

    // T9: unverified buyer cannot post requirement
    const unverifiedReq = await request(app)
      .post('/api/requirements')
      .set('Authorization', `Bearer ${buyerToken}`)
      .send({ crop: 'chilli', quantity: 20, price: 16500, validTill: '2027-06-01' });
    expect(unverifiedReq.status).toBe(403);

    // Admin verifies buyer
    const verifyRes = await request(app)
      .patch(`/api/admin/buyers/${buyerId}/verify`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ decision: 'approve' });
    expect(verifyRes.status).toBe(200);
    expect(verifyRes.body.verified).toBe(true);

    // Farmer creates listing
    const listing = await request(app)
      .post('/api/listings')
      .set('Authorization', `Bearer ${farmerToken}`)
      .send({ crop: 'chilli', quantity: 25, expectedPrice: 16000 });
    expect(listing.status).toBe(201);

    // Buyer sends offer
    const offer = await request(app)
      .post('/api/offers')
      .set('Authorization', `Bearer ${buyerToken}`)
      .send({ listingId: listing.body._id, price: 16200, quantity: 20 });
    expect(offer.status).toBe(201);

    // T11: phone hidden before acceptance
    const preContact = await request(app)
      .get(`/api/offers/${offer.body._id}/contact`)
      .set('Authorization', `Bearer ${buyerToken}`);
    expect(preContact.status).toBe(403);

    // Farmer accepts offer
    const accept = await request(app)
      .patch(`/api/offers/${offer.body._id}`)
      .set('Authorization', `Bearer ${farmerToken}`)
      .send({ action: 'accept' });
    expect(accept.status).toBe(200);

    // T12: accepting twice returns 409
    const accept2 = await request(app)
      .patch(`/api/offers/${offer.body._id}`)
      .set('Authorization', `Bearer ${farmerToken}`)
      .send({ action: 'accept' });
    expect(accept2.status).toBe(409);

    // T11: contact visible after acceptance
    const postContact = await request(app)
      .get(`/api/offers/${offer.body._id}/contact`)
      .set('Authorization', `Bearer ${buyerToken}`);
    expect(postContact.status).toBe(200);
    expect(postContact.body.farmer.phone).toBe('9111111111');
  });

  test('T13: profit calculation matches manual calculation', async () => {
    const res = await request(app)
      .post('/api/profit/compare')
      .set('Authorization', `Bearer ${farmerToken}`)
      .send({
        qty: 10,
        cultivationCost: 50000,
        options: [{ label: 'Mandi', price: 15000, commissionPct: 2, transport: 2000 }],
      });
    expect(res.status).toBe(200);
    // gross=150000, commission=3000, netIncome=145000, profit=95000
    expect(res.body.results[0].netIncome).toBe(145000);
    expect(res.body.results[0].profit).toBe(95000);
  });

  test('T14 & T15: IoT device key auth and sensor range validation', async () => {
    const dev = await request(app)
      .post('/api/iot/devices')
      .set('Authorization', `Bearer ${farmerToken}`)
      .send({ name: 'Field Node 1' });
    expect(dev.status).toBe(201);
    const key = dev.body.deviceKey;

    const badKey = await request(app)
      .post('/api/iot/readings')
      .set('x-device-key', 'wrong-key')
      .send({ moisture: 45, temp: 28, humidity: 60 });
    expect(badKey.status).toBe(401);

    const outOfRange = await request(app)
      .post('/api/iot/readings')
      .set('x-device-key', key)
      .send({ moisture: 150, temp: 28, humidity: 60 });
    expect(outOfRange.status).toBe(400);

    const ok = await request(app)
      .post('/api/iot/readings')
      .set('x-device-key', key)
      .send({ moisture: 45, temp: 28, humidity: 60, ph: 6.5 });
    expect(ok.status).toBe(201);

    // T10: another farmer cannot read this device
    const otherFarmer = await request(app)
      .get(`/api/iot/devices/${dev.body.id}/readings`)
      .set('Authorization', `Bearer ${farmer2Token}`);
    expect(otherFarmer.status).toBe(403);
  });

  test('T16: insurance missing area returns 400 and redirected never marks submitted', async () => {
    const bad = await request(app)
      .post('/api/insurance/drafts')
      .set('Authorization', `Bearer ${farmerToken}`)
      .send({ crop: 'chilli', season: 'kharif', year: 2026, surveyNumber: '123/A', village: 'Tenali', sowingDate: '2026-07-01' });
    expect(bad.status).toBe(400);

    const good = await request(app)
      .post('/api/insurance/drafts')
      .set('Authorization', `Bearer ${farmerToken}`)
      .send({ crop: 'chilli', season: 'kharif', year: 2026, surveyNumber: '123/A', areaAcres: 2.5, village: 'Tenali', sowingDate: '2026-07-01' });
    expect(good.status).toBe(201);

    const redir = await request(app)
      .post(`/api/insurance/drafts/${good.body._id}/redirected`)
      .set('Authorization', `Bearer ${farmerToken}`);
    expect(redir.status).toBe(200);
    expect(redir.body.submitted).toBe(false);
    expect(redir.body.draft.status).toBe('redirected');
  });

  test('Admin content requires source and validates CropRule ranges', async () => {
    const noSource = await request(app)
      .put('/api/admin/rules/chilli')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ parameter: 'ph', low: 6, high: 7.5, unit: 'pH' });
    expect(noSource.status).toBe(400);

    const badRange = await request(app)
      .put('/api/admin/rules/chilli')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ parameter: 'ph', low: 8, high: 6, unit: 'pH', source: 'ICAR' });
    expect(badRange.status).toBe(400);

    const okRule = await request(app)
      .put('/api/admin/rules/chilli')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ parameter: 'ph', low: 6, high: 7.5, unit: 'pH', source: 'ICAR' });
    expect(okRule.status).toBe(200);
  });
});
