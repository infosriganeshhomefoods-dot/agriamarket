import { jest } from '@jest/globals';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import request from 'supertest';
import axios from 'axios';
import app from '../src/app.js';
import Price from '../src/models/Price.js';
import Forecast from '../src/models/Forecast.js';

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
  await Promise.all([Price.deleteMany({}), Forecast.deleteMany({})]);
  jest.restoreAllMocks();
});

describe('GET /api/prices/forecast', () => {
  it('T4: returns 404 for unsupported crop', async () => {
    const res = await request(app).get('/api/prices/forecast?crop=Apple&market=Guntur');
    expect(res.status).toBe(404);
  });

  it('T18: returns 503 when ML service is down', async () => {
    await Price.create({
      date: new Date('2025-12-01'),
      state: 'Andhra Pradesh',
      district: 'Annamayya',
      market: 'Madanapalle',
      commodity: 'Tomato',
      variety: 'Local',
      modalPrice: 2000,
      arrivals: 100,
      source: 'DEMO'
    });

    jest.spyOn(axios, 'post').mockRejectedValue(new Error('connect ECONNREFUSED'));
    const res = await request(app).get('/api/prices/forecast?crop=Tomato&market=Madanapalle');
    expect(res.status).toBe(503);
    expect(res.body.message).toBe('Forecast service unavailable');
  });

  it('calls ML service, caches result in Forecast, and serves cached response', async () => {
    await Price.create({
      date: new Date('2025-12-01'),
      state: 'Andhra Pradesh',
      district: 'Annamayya',
      market: 'Madanapalle',
      commodity: 'Tomato',
      variety: 'Local',
      modalPrice: 2000,
      arrivals: 100,
      source: 'DEMO'
    });

    const spy = jest.spyOn(axios, 'post').mockResolvedValue({
      data: {
        crop: 'Tomato',
        market: 'Madanapalle',
        dataDate: '2025-12-01',
        modelName: 'XGBoost + LightGBM Quantile',
        modelVersion: '1.0.0',
        metrics: { mae: 45, rmse: 60, coverage: 0.82 },
        days: [
          { date: '2025-12-02', low: 1900, mid: 2020, high: 2150 },
          { date: '2025-12-03', low: 1910, mid: 2040, high: 2180 }
        ],
        shock: false,
        reasons: [{ feature: '7-day average price', effect: 35.2 }]
      }
    });

    const first = await request(app).get('/api/prices/forecast?crop=Tomato&market=Madanapalle');
    expect(first.status).toBe(200);
    expect(first.body.cached).toBe(false);
    expect(first.body.days).toHaveLength(2);
    expect(spy).toHaveBeenCalledTimes(1);

    const second = await request(app).get('/api/prices/forecast?crop=Tomato&market=Madanapalle');
    expect(second.status).toBe(200);
    expect(second.body.cached).toBe(true);
    expect(spy).toHaveBeenCalledTimes(1);
  });
});
