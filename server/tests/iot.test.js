import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import request from 'supertest';
import app from '../src/app.js';
import User from '../src/models/User.js';
import Device from '../src/models/Device.js';
import Reading from '../src/models/Reading.js';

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
  await Promise.all([User.deleteMany({}), Device.deleteMany({}), Reading.deleteMany({})]);
});

async function registerFarmer(phone) {
  await request(app).post('/api/auth/register').send({
    name: 'Farmer User',
    phone,
    password: 'password123',
    role: 'farmer',
    consent: true
  });
  const login = await request(app).post('/api/auth/login').send({ phone, password: 'password123' });
  return login.body.token;
}

describe('IoT Devices & Readings API', () => {
  it('T14 & T15: hashes device key, rejects bad/revoked key (401) and out-of-range values (400)', async () => {
    const farmer1 = await registerFarmer('9876543280');
    const farmer2 = await registerFarmer('9876543281');

    const devRes = await request(app)
      .post('/api/iot/devices')
      .set('Authorization', `Bearer ${farmer1}`)
      .send({ name: 'Field Plot 1' });
    expect(devRes.status).toBe(201);
    expect(devRes.body.deviceKey).toBeDefined();
    const { id: deviceId, deviceKey } = devRes.body;

    // keyHash never returned on list
    const listRes = await request(app)
      .get('/api/iot/devices')
      .set('Authorization', `Bearer ${farmer1}`);
    expect(listRes.body.items[0].keyHash).toBeUndefined();

    // T14: wrong device key -> 401
    const badKey = await request(app)
      .post('/api/iot/readings')
      .set('x-device-id', deviceId)
      .set('x-device-key', 'wrong-key')
      .send({ moisture: 45, temp: 28, humidity: 60 });
    expect(badKey.status).toBe(401);

    // T15: out-of-range sensor value -> 400
    const outOfRange = await request(app)
      .post('/api/iot/readings')
      .set('x-device-id', deviceId)
      .set('x-device-key', deviceKey)
      .send({ moisture: 150, temp: 28, humidity: 60 });
    expect(outOfRange.status).toBe(400);

    // Valid reading stored
    const okReading = await request(app)
      .post('/api/iot/readings')
      .set('x-device-id', deviceId)
      .set('x-device-key', deviceKey)
      .send({ moisture: 45, temp: 28, humidity: 60, ph: 6.5 });
    expect(okReading.status).toBe(201);

    // Other farmer -> 403
    const otherRead = await request(app)
      .get(`/api/iot/devices/${deviceId}/readings`)
      .set('Authorization', `Bearer ${farmer2}`);
    expect(otherRead.status).toBe(403);

    const ownRead = await request(app)
      .get(`/api/iot/devices/${deviceId}/readings`)
      .set('Authorization', `Bearer ${farmer1}`);
    expect(ownRead.status).toBe(200);
    expect(ownRead.body.items).toHaveLength(1);

    // Revoke device -> subsequent readings 401
    const rev = await request(app)
      .delete(`/api/iot/devices/${deviceId}`)
      .set('Authorization', `Bearer ${farmer1}`);
    expect(rev.status).toBe(200);

    const afterRevoke = await request(app)
      .post('/api/iot/readings')
      .set('x-device-id', deviceId)
      .set('x-device-key', deviceKey)
      .send({ moisture: 45, temp: 28, humidity: 60 });
    expect(afterRevoke.status).toBe(401);
  }, 15000);
});
