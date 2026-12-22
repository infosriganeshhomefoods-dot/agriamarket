import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import request from 'supertest';
import app from '../src/app.js';
import User from '../src/models/User.js';
import InsuranceDraft from '../src/models/InsuranceDraft.js';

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
  await Promise.all([User.deleteMany({}), InsuranceDraft.deleteMany({})]);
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

describe('Insurance Drafts API', () => {
  it('T16: rejects missing areaAcres with 400 and field error', async () => {
    const token = await registerFarmer('9876543270');
    const res = await request(app)
      .post('/api/insurance/drafts')
      .set('Authorization', `Bearer ${token}`)
      .send({
        crop: 'Paddy',
        season: 'kharif',
        year: 2026,
        surveyNumber: '124/A',
        village: 'Tenali',
        sowingDate: '2026-07-01'
      });
    expect(res.status).toBe(400);
    expect(res.body.fields.some((f) => f.field === 'areaAcres')).toBe(true);
  });

  it('creates draft, enforces owner, and marks redirected (never submitted)', async () => {
    const farmer1 = await registerFarmer('9876543271');
    const farmer2 = await registerFarmer('9876543272');

    const createRes = await request(app)
      .post('/api/insurance/drafts')
      .set('Authorization', `Bearer ${farmer1}`)
      .send({
        crop: 'Paddy',
        season: 'kharif',
        year: 2026,
        surveyNumber: '124/A',
        areaAcres: 2.5,
        village: 'Tenali',
        sowingDate: '2026-07-01'
      });
    expect(createRes.status).toBe(201);
    expect(createRes.body.status).toBe('ready');
    expect(createRes.body.notice).toContain('not yet submitted');
    const draftId = createRes.body.id;

    const otherGet = await request(app)
      .get(`/api/insurance/drafts/${draftId}`)
      .set('Authorization', `Bearer ${farmer2}`);
    expect(otherGet.status).toBe(403);

    const ownGet = await request(app)
      .get(`/api/insurance/drafts/${draftId}`)
      .set('Authorization', `Bearer ${farmer1}`);
    expect(ownGet.status).toBe(200);
    expect(ownGet.body.officialPortalUrl).toBe('https://pmfby.gov.in');
    expect(ownGet.body.premiumFacts.kharifCapPct).toBe(2);

    const redir = await request(app)
      .post(`/api/insurance/drafts/${draftId}/redirected`)
      .set('Authorization', `Bearer ${farmer1}`);
    expect(redir.status).toBe(200);
    expect(redir.body.status).toBe('redirected');
    expect(redir.body.status).not.toBe('submitted');
  });
});
