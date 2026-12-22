import { jest } from '@jest/globals';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import request from 'supertest';
import axios from 'axios';
import app from '../src/app.js';
import User from '../src/models/User.js';
import Diagnosis from '../src/models/Diagnosis.js';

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
  await Promise.all([User.deleteMany({}), Diagnosis.deleteMany({})]);
  jest.restoreAllMocks();
});

async function registerAndLogin(phone, role = 'farmer') {
  await request(app).post('/api/auth/register').send({
    name: `${role} User`,
    phone,
    password: 'password123',
    role,
    consent: true
  });
  const login = await request(app)
    .post('/api/auth/login')
    .send({ phone, password: 'password123' });
  return login.body.token;
}

describe('POST /api/health/leaf & GET /api/health/history', () => {
  it('T5: rejects PDF uploaded as leaf image with 400', async () => {
    const token = await registerAndLogin('9876543230');
    const res = await request(app)
      .post('/api/health/leaf')
      .set('Authorization', `Bearer ${token}`)
      .field('crop', 'Tomato')
      .attach('file', Buffer.from('%PDF-1.4 fake'), { filename: 'doc.pdf', contentType: 'application/pdf' });
    expect(res.status).toBe(400);
    expect(res.body.message).toBe('JPG or PNG only');
  });

  it('rejects oversized upload (> 5 MB) with 413', async () => {
    const token = await registerAndLogin('9876543231');
    const bigBuf = Buffer.alloc(5 * 1024 * 1024 + 10, 1);
    const res = await request(app)
      .post('/api/health/leaf')
      .set('Authorization', `Bearer ${token}`)
      .field('crop', 'Tomato')
      .attach('file', bigBuf, { filename: 'big.jpg', contentType: 'image/jpeg' });
    expect(res.status).toBe(413);
  });

  it('rejects buyer role with 403', async () => {
    const buyerToken = await registerAndLogin('9876543232', 'buyer');
    const res = await request(app)
      .post('/api/health/leaf')
      .set('Authorization', `Bearer ${buyerToken}`)
      .field('crop', 'Tomato')
      .attach('file', Buffer.from('fakeimg'), { filename: 'leaf.jpg', contentType: 'image/jpeg' });
    expect(res.status).toBe(403);
  });

  it('T6 & history ownership: saves uncertain diagnosis and isolates farmer history', async () => {
    const farmer1 = await registerAndLogin('9876543233');
    const farmer2 = await registerAndLogin('9876543234');

    jest.spyOn(axios, 'post').mockResolvedValue({
      data: {
        label: 'uncertain',
        confidence: 0.42,
        uncertain: true,
        advice: 'Not sure: retake the photo or contact an agriculture officer.'
      }
    });

    const uploadRes = await request(app)
      .post('/api/health/leaf')
      .set('Authorization', `Bearer ${farmer1}`)
      .field('crop', 'Tomato')
      .attach('file', Buffer.from('fakejpg'), { filename: 'leaf.jpg', contentType: 'image/jpeg' });

    expect(uploadRes.status).toBe(201);
    expect(uploadRes.body.uncertain).toBe(true);
    expect(uploadRes.body.label).toBe('uncertain');

    const hist1 = await request(app)
      .get('/api/health/history')
      .set('Authorization', `Bearer ${farmer1}`);
    expect(hist1.status).toBe(200);
    expect(hist1.body.items).toHaveLength(1);
    expect(hist1.body.items[0].imagePath).toBeUndefined();

    const hist2 = await request(app)
      .get('/api/health/history')
      .set('Authorization', `Bearer ${farmer2}`);
    expect(hist2.status).toBe(200);
    expect(hist2.body.items).toHaveLength(0);
  });
});
