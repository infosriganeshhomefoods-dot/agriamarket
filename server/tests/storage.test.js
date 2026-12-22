import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import request from 'supertest';
import app from '../src/app.js';
import User from '../src/models/User.js';
import Storage from '../src/models/Storage.js';
import Guidance from '../src/models/Guidance.js';
import { seedAdmin } from '../src/utils/seedAdmin.js';
import { storeGain } from '../src/utils/formulas.js';

let mongoServer;

beforeAll(async () => {
  process.env.JWT_SECRET = 'test-jwt-secret-at-least-32-chars-long';
  mongoServer = await MongoMemoryServer.create();
  await mongoose.connect(mongoServer.getUri());
  await Storage.syncIndexes();
});

afterAll(async () => {
  await mongoose.disconnect();
  if (mongoServer) {
    await mongoServer.stop();
  }
});

beforeEach(async () => {
  await Promise.all([User.deleteMany({}), Storage.deleteMany({}), Guidance.deleteMany({})]);
});

describe('Preservation and Storage APIs', () => {
  it('computes storeGain accurately', () => {
    const res = storeGain({
      qty: 20,
      todayPrice: 1800,
      laterPrice: 2200,
      lossPct: 5,
      storageCost: 1500,
      extraTransport: 500
    });
    expect(res.remainingQty).toBe(19);
    expect(res.storeGain).toBe(3800);
  });

  it('supports admin storage/guidance publishing, hides unpublished, and searches 2dsphere nearby', async () => {
    await seedAdmin({ name: 'Admin', phone: '9000000007', password: 'adminPassword123' });
    const adminLogin = await request(app)
      .post('/api/auth/login')
      .send({ phone: '9000000007', password: 'adminPassword123' });
    const adminToken = adminLogin.body.token;

    await request(app).post('/api/auth/register').send({
      name: 'Farmer Storage',
      phone: '9876543260',
      password: 'password123',
      role: 'farmer',
      consent: true
    });
    const farmerLogin = await request(app)
      .post('/api/auth/login')
      .send({ phone: '9876543260', password: 'password123' });
    const farmerToken = farmerLogin.body.token;

    // Storage without sourceUrl rejected
    const badStorage = await request(app)
      .post('/api/admin/storage')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ name: 'Cold Unit', type: 'cold', lat: 13.55, lng: 78.5, district: 'Annamayya', contact: '08571-222222' });
    expect(badStorage.status).toBe(400);

    const okStorage = await request(app)
      .post('/api/admin/storage')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        name: 'Madanapalle Cold Room',
        type: 'cold',
        lat: 13.55,
        lng: 78.5,
        district: 'Annamayya',
        contact: '08571-222222',
        sourceUrl: 'https://wdra.gov.in'
      });
    expect(okStorage.status).toBe(201);

    const nearby = await request(app).get('/api/storage/nearby?lat=13.56&lng=78.51&radiusKm=500');
    expect(nearby.status).toBe(200);
    expect(nearby.body.radiusKm).toBe(100);
    expect(nearby.body.items).toHaveLength(1);
    expect(nearby.body.items[0].name).toBe('Madanapalle Cold Room');

    // Unpublished guidance hidden
    await Guidance.create({
      crop: 'Onion',
      harvestSigns: { te: 'Neck fall', en: 'Neck fall' },
      preservation: { te: 'Cure in shade', en: 'Cure in shade' },
      source: 'ICAR',
      published: false
    });
    const unpub = await request(app).get('/api/guidance/Onion');
    expect(unpub.status).toBe(404);

    // Publish Tomato guidance (no source -> 400)
    const noSrc = await request(app)
      .put('/api/admin/guidance/Tomato')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        harvestSigns: { te: 'పక్వ దశ', en: 'Mature green' },
        preservation: { te: 'నీడలో నిల్వ', en: 'Shade crates' }
      });
    expect(noSrc.status).toBe(400);

    const pub = await request(app)
      .put('/api/admin/guidance/Tomato')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        harvestSigns: { te: 'పక్వ దశ', en: 'Mature green' },
        preservation: { te: 'నీడలో నిల్వ', en: 'Shade crates' },
        storageTemp: '12-15 C',
        source: 'ICAR-IIHR',
        published: true
      });
    expect(pub.status).toBe(200);

    const gotGuidance = await request(app).get('/api/guidance/Tomato?language=en');
    expect(gotGuidance.status).toBe(200);
    expect(gotGuidance.body.source).toBe('ICAR-IIHR');

    // Store or sell decision (> 7 days carries warning)
    const dec = await request(app)
      .post('/api/storage/decision')
      .set('Authorization', `Bearer ${farmerToken}`)
      .send({
        qty: 20,
        todayPrice: 1800,
        laterPrice: 2200,
        lossPct: 5,
        days: 14,
        storageCost: 1500,
        extraTransport: 500
      });
    expect(dec.status).toBe(200);
    expect(dec.body.storeGain).toBe(3800);
    expect(dec.body.warning).toContain('7 days');
  });
});
