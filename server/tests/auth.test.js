const request = require('supertest');
const { MongoMemoryServer } = require('mongodb-memory-server');
const { connectDb, disconnectDb } = require('../src/config/db');
const app = require('../src/app');

let mongod;

beforeAll(async () => {
  mongod = await MongoMemoryServer.create();
  await connectDb(mongod.getUri());
});

afterAll(async () => {
  await disconnectDb();
  if (mongod) await mongod.stop();
});

describe('Health & Auth API (T1-T3)', () => {
  let token;

  test('GET /api/health returns ok', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
  });

  test('T1: rejects invalid Indian mobile number', async () => {
    const res = await request(app).post('/api/auth/register').send({
      name: 'Raju',
      phone: '12345',
      password: 'Password123',
      role: 'farmer',
      consent: true,
    });
    expect(res.status).toBe(400);
    expect(res.body.fields.phone).toBeDefined();
  });

  test('T3: rejects public admin registration', async () => {
    const res = await request(app).post('/api/auth/register').send({
      name: 'Fake Admin',
      phone: '9876543210',
      password: 'Password123',
      role: 'admin',
      consent: true,
    });
    expect(res.status).toBe(400);
  });

  test('requires consent to register', async () => {
    const res = await request(app).post('/api/auth/register').send({
      name: 'Raju',
      phone: '9876543210',
      password: 'Password123',
      role: 'farmer',
      consent: false,
    });
    expect(res.status).toBe(400);
  });

  test('registers farmer, rejects duplicate phone with 409', async () => {
    const payload = {
      name: 'Raju',
      phone: '9876543210',
      password: 'Password123',
      role: 'farmer',
      consent: true,
    };
    const res = await request(app).post('/api/auth/register').send(payload);
    expect(res.status).toBe(201);
    expect(res.body.token).toBeDefined();

    const dup = await request(app).post('/api/auth/register').send(payload);
    expect(dup.status).toBe(409);
  });

  test('T2: wrong password returns 401 with generic message', async () => {
    const res = await request(app).post('/api/auth/login').send({
      phone: '9876543210',
      password: 'WrongPassword',
    });
    expect(res.status).toBe(401);
    expect(res.body.message).toBe('Invalid phone number or password');
  });

  test('logs in, fetches /me, ignores role change on PATCH /me, deletes on DELETE /me', async () => {
    const loginRes = await request(app).post('/api/auth/login').send({
      phone: '9876543210',
      password: 'Password123',
    });
    expect(loginRes.status).toBe(200);
    token = loginRes.body.token;

    const meRes = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${token}`);
    expect(meRes.status).toBe(200);
    expect(meRes.body.passwordHash).toBeUndefined();

    const patchRes = await request(app)
      .patch('/api/auth/me')
      .set('Authorization', `Bearer ${token}`)
      .send({ name: 'Raju K', role: 'admin' });
    expect(patchRes.status).toBe(200);
    expect(patchRes.body.name).toBe('Raju K');
    expect(patchRes.body.role).toBe('farmer');

    const badDelete = await request(app)
      .delete('/api/auth/me')
      .set('Authorization', `Bearer ${token}`)
      .send({ password: 'Wrong' });
    expect(badDelete.status).toBe(401);

    const delRes = await request(app)
      .delete('/api/auth/me')
      .set('Authorization', `Bearer ${token}`)
      .send({ password: 'Password123' });
    expect(delRes.status).toBe(200);
  });
});
