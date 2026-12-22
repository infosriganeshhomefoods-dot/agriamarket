import express from 'express';
import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import request from 'supertest';
import app from '../src/app.js';
import User from '../src/models/User.js';
import { authenticate, allow, requireOwner } from '../src/middleware/auth.js';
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
  await User.deleteMany({});
});

describe('Auth API', () => {
  const validFarmer = {
    name: 'Raju Farmer',
    phone: '9876543210',
    password: 'password123',
    role: 'farmer',
    consent: true
  };

  describe('POST /api/auth/register', () => {
    it('registers a farmer with consent', async () => {
      const res = await request(app).post('/api/auth/register').send(validFarmer);
      expect(res.status).toBe(201);
      expect(res.body.message).toBe('Registered');

      const saved = await User.findOne({ phone: validFarmer.phone }).select('+passwordHash');
      expect(saved).toBeTruthy();
      expect(saved.passwordHash).not.toBe(validFarmer.password);
      expect(saved.consentAt).toBeInstanceOf(Date);
    });

    it('T1: rejects invalid Indian mobile phone with 400', async () => {
      const res = await request(app)
        .post('/api/auth/register')
        .send({ ...validFarmer, phone: '1234567890' });
      expect(res.status).toBe(400);
      expect(res.body.fields).toBeDefined();
    });

    it('T3: rejects public registration as admin with 400', async () => {
      const res = await request(app)
        .post('/api/auth/register')
        .send({ ...validFarmer, role: 'admin' });
      expect(res.status).toBe(400);
    });

    it('rejects registration when consent is false with 400', async () => {
      const res = await request(app)
        .post('/api/auth/register')
        .send({ ...validFarmer, consent: false });
      expect(res.status).toBe(400);
    });

    it('rejects duplicate phone with 409', async () => {
      await request(app).post('/api/auth/register').send(validFarmer);
      const res = await request(app).post('/api/auth/register').send(validFarmer);
      expect(res.status).toBe(409);
    });
  });

  describe('POST /api/auth/login', () => {
    beforeEach(async () => {
      await request(app).post('/api/auth/register').send(validFarmer);
    });

    it('returns token and role on valid credentials', async () => {
      const res = await request(app)
        .post('/api/auth/login')
        .send({ phone: validFarmer.phone, password: validFarmer.password });
      expect(res.status).toBe(200);
      expect(res.body.role).toBe('farmer');
      expect(res.body.token).toBeDefined();
    });

    it('T2: returns generic 401 on wrong password or unknown phone', async () => {
      const wrongPass = await request(app)
        .post('/api/auth/login')
        .send({ phone: validFarmer.phone, password: 'wrongpassword' });
      const wrongPhone = await request(app)
        .post('/api/auth/login')
        .send({ phone: '9876543211', password: validFarmer.password });

      expect(wrongPass.status).toBe(401);
      expect(wrongPhone.status).toBe(401);
      expect(wrongPass.body.message).toBe('Wrong phone or password');
      expect(wrongPhone.body.message).toBe('Wrong phone or password');
    });
  });

  describe('GET / PATCH / DELETE /api/auth/me', () => {
    let token;
    let userId;

    beforeEach(async () => {
      await request(app).post('/api/auth/register').send(validFarmer);
      const loginRes = await request(app)
        .post('/api/auth/login')
        .send({ phone: validFarmer.phone, password: validFarmer.password });
      token = loginRes.body.token;
      const user = await User.findOne({ phone: validFarmer.phone });
      userId = user.id;
    });

    it('returns profile without secrets', async () => {
      const res = await request(app)
        .get('/api/auth/me')
        .set('Authorization', `Bearer ${token}`);
      expect(res.status).toBe(200);
      expect(res.body.phone).toBe(validFarmer.phone);
      expect(res.body.passwordHash).toBeUndefined();
    });

    it('rejects expired token with 401', async () => {
      const expired = jwt.sign(
        { id: userId, role: 'farmer' },
        process.env.JWT_SECRET,
        { algorithm: 'HS256', expiresIn: '-10s' }
      );
      const res = await request(app)
        .get('/api/auth/me')
        .set('Authorization', `Bearer ${expired}`);
      expect(res.status).toBe(401);
    });

    it('updates allowed fields and ignores role change', async () => {
      const res = await request(app)
        .patch('/api/auth/me')
        .set('Authorization', `Bearer ${token}`)
        .send({ name: 'Raju Updated', language: 'en', district: 'Guntur', role: 'admin' });
      expect(res.status).toBe(200);
      expect(res.body.name).toBe('Raju Updated');
      expect(res.body.language).toBe('en');
      expect(res.body.district).toBe('Guntur');
      expect(res.body.role).toBe('farmer');
    });

    it('rejects delete on wrong password with 401', async () => {
      const res = await request(app)
        .delete('/api/auth/me')
        .set('Authorization', `Bearer ${token}`)
        .send({ password: 'wrongpassword' });
      expect(res.status).toBe(401);
    });

    it('deactivates and removes personal data on delete', async () => {
      const res = await request(app)
        .delete('/api/auth/me')
        .set('Authorization', `Bearer ${token}`)
        .send({ password: validFarmer.password });
      expect(res.status).toBe(200);

      const loginAfter = await request(app)
        .post('/api/auth/login')
        .send({ phone: validFarmer.phone, password: validFarmer.password });
      expect(loginAfter.status).toBe(401);
    });
  });

  describe('Role and ownership middleware + Admin seed', () => {
    it('enforces roles and record ownership', async () => {
      await request(app).post('/api/auth/register').send(validFarmer);
      await request(app)
        .post('/api/auth/register')
        .send({ ...validFarmer, name: 'Other Farmer', phone: '9876543212' });

      const farmer1Login = await request(app)
        .post('/api/auth/login')
        .send({ phone: validFarmer.phone, password: validFarmer.password });
      const farmer2Login = await request(app)
        .post('/api/auth/login')
        .send({ phone: '9876543212', password: validFarmer.password });

      const farmer1 = await User.findOne({ phone: validFarmer.phone });

      const seed1 = await seedAdmin({
        name: 'Admin User',
        phone: '9000000001',
        password: 'adminPassword123'
      });
      expect(seed1.created).toBe(true);
      const seed2 = await seedAdmin({
        name: 'Admin User',
        phone: '9000000001',
        password: 'adminPassword123'
      });
      expect(seed2.created).toBe(false);

      const adminLogin = await request(app)
        .post('/api/auth/login')
        .send({ phone: '9000000001', password: 'adminPassword123' });

      const testApp = express();
      testApp.get('/admin-only', authenticate, allow('admin'), (req, res) => res.json({ ok: true }));
      testApp.get(
        '/owned/:ownerId',
        authenticate,
        requireOwner((req) => (req.params.ownerId === 'missing' ? null : req.params.ownerId)),
        (req, res) => res.json({ ok: true })
      );

      const farmerAdminRes = await request(testApp)
        .get('/admin-only')
        .set('Authorization', `Bearer ${farmer1Login.body.token}`);
      expect(farmerAdminRes.status).toBe(403);

      const adminRes = await request(testApp)
        .get('/admin-only')
        .set('Authorization', `Bearer ${adminLogin.body.token}`);
      expect(adminRes.status).toBe(200);

      const ownerOk = await request(testApp)
        .get(`/owned/${farmer1.id}`)
        .set('Authorization', `Bearer ${farmer1Login.body.token}`);
      expect(ownerOk.status).toBe(200);

      const otherFarmer = await request(testApp)
        .get(`/owned/${farmer1.id}`)
        .set('Authorization', `Bearer ${farmer2Login.body.token}`);
      expect(otherFarmer.status).toBe(403);

      const missingRecord = await request(testApp)
        .get('/owned/missing')
        .set('Authorization', `Bearer ${farmer1Login.body.token}`);
      expect(missingRecord.status).toBe(404);
    });
  });
});
