import request from 'supertest';
import app from '../src/app.js';

describe('GET /api/health', () => {
  it('returns ok status and service name', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
    expect(res.body.service).toBe('server');
    expect(res.body.timestamp).toBeDefined();
  });
});
