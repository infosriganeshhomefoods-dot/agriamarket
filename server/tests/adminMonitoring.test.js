import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import request from 'supertest';
import app from '../src/app.js';
import User from '../src/models/User.js';
import Price from '../src/models/Price.js';
import AuditLog from '../src/models/AuditLog.js';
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
  await Promise.all([User.deleteMany({}), Price.deleteMany({}), AuditLog.deleteMany({})]);
});

describe('Admin Monitoring & Audit APIs', () => {
  it('blocks non-admin with 403 and exposes monitoring & audit without secrets', async () => {
    await request(app).post('/api/auth/register').send({
      name: 'Farmer User',
      phone: '9876543290',
      password: 'password123',
      role: 'farmer',
      consent: true
    });
    const farmerLogin = await request(app)
      .post('/api/auth/login')
      .send({ phone: '9876543290', password: 'password123' });

    const forbiddenMon = await request(app)
      .get('/api/admin/monitoring')
      .set('Authorization', `Bearer ${farmerLogin.body.token}`);
    expect(forbiddenMon.status).toBe(403);

    const forbiddenAudit = await request(app)
      .get('/api/admin/audit')
      .set('Authorization', `Bearer ${farmerLogin.body.token}`);
    expect(forbiddenAudit.status).toBe(403);

    await seedAdmin({ name: 'Admin', phone: '9000000010', password: 'adminPassword123' });
    const adminLogin = await request(app)
      .post('/api/auth/login')
      .send({ phone: '9000000010', password: 'adminPassword123' });
    const adminToken = adminLogin.body.token;

    await Price.create({
      date: new Date('2025-12-10'),
      state: 'Andhra Pradesh',
      district: 'Guntur',
      market: 'Guntur',
      commodity: 'Chilli',
      variety: 'Teja',
      modalPrice: 14500,
      arrivals: 200,
      source: 'DEMO'
    });
    await AuditLog.create({ action: 'DAILY_DATA_JOB', target: '{"status":"failed"}' });

    const monRes = await request(app)
      .get('/api/admin/monitoring')
      .set('Authorization', `Bearer ${adminToken}`);
    expect(monRes.status).toBe(200);
    expect(monRes.body.dataFreshness.totalPriceRows).toBe(1);
    expect(monRes.body.failedJobs).toHaveLength(1);
    expect(JSON.stringify(monRes.body)).not.toContain(process.env.JWT_SECRET);

    const auditRes = await request(app)
      .get('/api/admin/audit')
      .set('Authorization', `Bearer ${adminToken}`);
    expect(auditRes.status).toBe(200);
    expect(auditRes.body.items).toHaveLength(1);
  });
});
