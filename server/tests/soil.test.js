import { jest } from '@jest/globals';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import request from 'supertest';
import axios from 'axios';
import app from '../src/app.js';
import User from '../src/models/User.js';
import SoilReport from '../src/models/SoilReport.js';
import CropRule from '../src/models/CropRule.js';
import { seedAdmin } from '../src/utils/seedAdmin.js';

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
  await Promise.all([User.deleteMany({}), SoilReport.deleteMany({}), CropRule.deleteMany({})]);
  jest.restoreAllMocks();
});

async function registerAndLogin(phone) {
  await request(app).post('/api/auth/register').send({
    name: 'Farmer User',
    phone,
    password: 'password123',
    role: 'farmer',
    consent: true
  });
  const login = await request(app).post('/api/auth/login').send({ phone, password: 'password123' });
  return { token: login.body.token, user: await User.findOne({ phone }) };
}

describe('Soil OCR, confirmation, rules, and analysis', () => {
  it('T7: warns when soil report is older than 2 years and rejects future dates', async () => {
    const { token } = await registerAndLogin('9876543240');

    const futureRes = await request(app)
      .post('/api/health/soil')
      .set('Authorization', `Bearer ${token}`)
      .send({ testDate: '2099-01-01', values: { ph: 6.5 } });
    expect(futureRes.status).toBe(400);

    const oldRes = await request(app)
      .post('/api/health/soil')
      .set('Authorization', `Bearer ${token}`)
      .send({ testDate: '2022-01-01', values: { ph: 5.5, n: 150 } });
    expect(oldRes.status).toBe(201);
    expect(oldRes.body.retestWarning).toBe(true);
    expect(oldRes.body.confirmed).toBe(true);
  });

  it('T8: unconfirmed soil report is not sent to /analyse', async () => {
    const { token, user } = await registerAndLogin('9876543241');
    const unconfirmed = await SoilReport.create({
      farmerId: user._id,
      testDate: new Date('2025-10-01'),
      values: { n: 100 },
      confirmed: false
    });

    const spy = jest.spyOn(axios, 'post').mockResolvedValue({
      data: { causes: [], missingData: ['Confirmed soil report not provided'], retestRecommended: false }
    });

    const res = await request(app)
      .post('/api/health/analyse')
      .set('Authorization', `Bearer ${token}`)
      .send({ crop: 'Tomato', soilReportId: unconfirmed.id });

    expect(res.status).toBe(200);
    expect(spy.mock.calls[0][1].soilValues).toBeNull();
  });

  it('validates admin crop rules (source required, low <= high) and keeps unverified empty', async () => {
    await seedAdmin({ name: 'Admin', phone: '9000000005', password: 'adminPassword123' });
    const adminLogin = await request(app)
      .post('/api/auth/login')
      .send({ phone: '9000000005', password: 'adminPassword123' });

    const badRange = await request(app)
      .put('/api/admin/rules/Tomato')
      .set('Authorization', `Bearer ${adminLogin.body.token}`)
      .send({
        source: 'ICAR',
        ranges: [{ parameter: 'ph', low: 8.0, high: 5.0, unit: 'pH' }]
      });
    expect(badRange.status).toBe(400);

    const noSource = await request(app)
      .put('/api/admin/rules/Tomato')
      .set('Authorization', `Bearer ${adminLogin.body.token}`)
      .send({
        ranges: [{ parameter: 'ph', low: 5.5, high: 7.5, unit: 'pH' }]
      });
    expect(noSource.status).toBe(400);

    const ok = await request(app)
      .put('/api/admin/rules/Tomato')
      .set('Authorization', `Bearer ${adminLogin.body.token}`)
      .send({
        source: 'ICAR Vegetable Research',
        reviewedBy: 'Dr. Rao',
        ranges: [{ parameter: 'ph', low: 5.5, high: 7.5, unit: 'pH' }]
      });
    expect(ok.status).toBe(200);
    expect(ok.body.rules).toHaveLength(1);
  });
});
