import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import request from 'supertest';
import app from '../src/app.js';
import User from '../src/models/User.js';
import Buyer from '../src/models/Buyer.js';
import Listing from '../src/models/Listing.js';
import Requirement from '../src/models/Requirement.js';
import Offer from '../src/models/Offer.js';
import Report from '../src/models/Report.js';
import AuditLog from '../src/models/AuditLog.js';
import { seedAdmin } from '../src/utils/seedAdmin.js';
import { netIncome, profit, matchScore } from '../src/utils/formulas.js';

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
  await Promise.all([
    User.deleteMany({}),
    Buyer.deleteMany({}),
    Listing.deleteMany({}),
    Requirement.deleteMany({}),
    Offer.deleteMany({}),
    Report.deleteMany({}),
    AuditLog.deleteMany({})
  ]);
});

async function registerAndLogin(phone, role) {
  await request(app).post('/api/auth/register').send({
    name: `${role} ${phone.slice(-4)}`,
    phone,
    password: 'password123',
    role,
    consent: true
  });
  const res = await request(app)
    .post('/api/auth/login')
    .send({ phone, password: 'password123' });
  return res.body.token;
}

describe('Business formulas unit tests', () => {
  it('T13: matches Ch 15 manual profit calculation and handles missing values', () => {
    const intermediaryNet = netIncome({
      price: 2000,
      qty: 20,
      commissionPct: 6,
      transport: 1000,
      packing: 600
    });
    expect(intermediaryNet).toBe(36000);
    expect(profit({ price: 2000, qty: 20, commissionPct: 6, transport: 1000, packing: 600, cultivationCost: 30000 })).toBe(6000);

    const directNet = netIncome({
      price: 2100,
      qty: 20,
      commissionPct: 0,
      transport: 2500,
      packing: 800
    });
    expect(directNet).toBe(38700);
    expect(profit({ price: 2100, qty: 20, transport: 2500, packing: 800, cultivationCost: 30000 })).toBe(8700);

    expect(matchScore({ price: 1, distance: 0.5, quantityFit: 1, history: 0.5 })).toBe(0.8);
    expect(matchScore({ price: 2, distance: -1 })).toBe(0.4);
  });
});

describe('Marketplace & Profit API full flow', () => {
  it('enforces buyer verification, listing ownership, matching, offers, contacts, and profit', async () => {
    const farmerToken = await registerAndLogin('9876543250', 'farmer');
    const otherFarmerToken = await registerAndLogin('9876543251', 'farmer');
    const buyerToken = await registerAndLogin('9876543252', 'buyer');

    await seedAdmin({ name: 'Admin', phone: '9000000006', password: 'adminPassword123' });
    const adminLogin = await request(app)
      .post('/api/auth/login')
      .send({ phone: '9000000006', password: 'adminPassword123' });
    const adminToken = adminLogin.body.token;

    // Buyer submits profile; duplicate returns 409
    const buyerRes = await request(app)
      .post('/api/buyers')
      .set('Authorization', `Bearer ${buyerToken}`)
      .send({
        company: 'FreshAgro Exports',
        licenceRef: 'LIC-101',
        cropsWanted: ['Tomato'],
        location: { type: 'Point', coordinates: [78.5, 13.55] }
      });
    expect(buyerRes.status).toBe(201);
    const buyerId = buyerRes.body._id;

    const dupBuyer = await request(app)
      .post('/api/buyers')
      .set('Authorization', `Bearer ${buyerToken}`)
      .send({ company: 'Dup', cropsWanted: ['Tomato'] });
    expect(dupBuyer.status).toBe(409);

    // Unverified buyer hidden and blocked from requirements (T9)
    const publicBuyersBefore = await request(app).get('/api/buyers');
    expect(publicBuyersBefore.body.items).toHaveLength(0);

    const unverifiedReq = await request(app)
      .post('/api/requirements')
      .set('Authorization', `Bearer ${buyerToken}`)
      .send({ crop: 'Tomato', quantity: 50, price: 2200, validTill: '2028-01-01' });
    expect(unverifiedReq.status).toBe(403);

    // Admin pending & verification
    const nonAdminPending = await request(app)
      .get('/api/admin/buyers/pending')
      .set('Authorization', `Bearer ${farmerToken}`);
    expect(nonAdminPending.status).toBe(403);

    const rejectNoReason = await request(app)
      .patch(`/api/admin/buyers/${buyerId}/verify`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ decision: 'reject' });
    expect(rejectNoReason.status).toBe(400);

    const approve = await request(app)
      .patch(`/api/admin/buyers/${buyerId}/verify`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ decision: 'approve' });
    expect(approve.status).toBe(200);
    expect(approve.body.verified).toBe(true);

    const publicBuyersAfter = await request(app).get('/api/buyers');
    expect(publicBuyersAfter.body.items).toHaveLength(1);

    // Verified buyer creates requirement (past date -> 400)
    const pastReq = await request(app)
      .post('/api/requirements')
      .set('Authorization', `Bearer ${buyerToken}`)
      .send({ crop: 'Tomato', quantity: 50, price: 2200, validTill: '2020-01-01' });
    expect(pastReq.status).toBe(400);

    const validReq = await request(app)
      .post('/api/requirements')
      .set('Authorization', `Bearer ${buyerToken}`)
      .send({ crop: 'Tomato', quantity: 25, price: 2200, validTill: '2028-01-01' });
    expect(validReq.status).toBe(201);

    const openReqs = await request(app).get('/api/requirements?crop=Tomato');
    expect(openReqs.body.items).toHaveLength(1);

    // Farmer creates listing (quantity 0 -> 400)
    const zeroList = await request(app)
      .post('/api/listings')
      .set('Authorization', `Bearer ${farmerToken}`)
      .send({ crop: 'Tomato', quantity: 0 });
    expect(zeroList.status).toBe(400);

    const listRes = await request(app)
      .post('/api/listings')
      .set('Authorization', `Bearer ${farmerToken}`)
      .send({
        crop: 'Tomato',
        variety: 'Local',
        quantity: 20,
        expectedPrice: 2100,
        location: { type: 'Point', coordinates: [78.48, 13.55] }
      });
    expect(listRes.status).toBe(201);
    const listingId = listRes.body._id;

    // Buyer sees open listings without farmer phone
    const buyerListings = await request(app)
      .get('/api/listings')
      .set('Authorization', `Bearer ${buyerToken}`);
    expect(buyerListings.status).toBe(200);
    expect(buyerListings.body.items[0].farmerId.phone).toBeUndefined();

    // T10: other farmer cannot delete listing
    const otherDel = await request(app)
      .delete(`/api/listings/${listingId}`)
      .set('Authorization', `Bearer ${otherFarmerToken}`);
    expect(otherDel.status).toBe(403);

    // Matches
    const matchesRes = await request(app)
      .get(`/api/listings/${listingId}/matches`)
      .set('Authorization', `Bearer ${farmerToken}`);
    expect(matchesRes.status).toBe(200);
    expect(matchesRes.body.matches).toHaveLength(1);
    expect(matchesRes.body.matches[0].parts.price).toBeDefined();

    // Offer flow: above quantity -> 400
    const badOffer = await request(app)
      .post('/api/offers')
      .set('Authorization', `Bearer ${buyerToken}`)
      .send({ listingId, price: 2200, quantity: 30 });
    expect(badOffer.status).toBe(400);

    const offerRes = await request(app)
      .post('/api/offers')
      .set('Authorization', `Bearer ${buyerToken}`)
      .send({ listingId, price: 2200, quantity: 20 });
    expect(offerRes.status).toBe(201);
    const offerId = offerRes.body._id;

    // T11: contact hidden before acceptance
    const contactBefore = await request(app)
      .get(`/api/offers/${offerId}/contact`)
      .set('Authorization', `Bearer ${buyerToken}`);
    expect(contactBefore.status).toBe(403);

    // Accept offer; T12: accepting twice -> 409
    const accept1 = await request(app)
      .patch(`/api/offers/${offerId}`)
      .set('Authorization', `Bearer ${farmerToken}`)
      .send({ action: 'accept' });
    expect(accept1.status).toBe(200);

    const accept2 = await request(app)
      .patch(`/api/offers/${offerId}`)
      .set('Authorization', `Bearer ${farmerToken}`)
      .send({ action: 'accept' });
    expect(accept2.status).toBe(409);

    // Contact revealed after acceptance
    const contactAfter = await request(app)
      .get(`/api/offers/${offerId}/contact`)
      .set('Authorization', `Bearer ${buyerToken}`);
    expect(contactAfter.status).toBe(200);
    expect(contactAfter.body.farmer.phone).toBe('9876543250');

    // Progress & Report
    const prog = await request(app)
      .patch(`/api/offers/${offerId}/progress`)
      .set('Authorization', `Bearer ${farmerToken}`)
      .send({ delivery: 'delivered', payment: 'paid' });
    expect(prog.status).toBe(200);

    const badReport = await request(app)
      .post('/api/reports')
      .set('Authorization', `Bearer ${otherFarmerToken}`)
      .send({ offerId, reason: 'Not participant' });
    expect(badReport.status).toBe(403);

    const okReport = await request(app)
      .post('/api/reports')
      .set('Authorization', `Bearer ${farmerToken}`)
      .send({ offerId, reason: 'Delayed unloading' });
    expect(okReport.status).toBe(201);

    // Profit compare API (negative -> 400)
    const badProfit = await request(app)
      .post('/api/profit/compare')
      .set('Authorization', `Bearer ${farmerToken}`)
      .send({
        qty: -5,
        cultivationCost: 30000,
        options: [
          { label: 'Mandi', price: 2000 },
          { label: 'Direct', price: 2100 }
        ]
      });
    expect(badProfit.status).toBe(400);

    const okProfit = await request(app)
      .post('/api/profit/compare')
      .set('Authorization', `Bearer ${farmerToken}`)
      .send({
        qty: 20,
        cultivationCost: 30000,
        options: [
          { label: 'Mandi', price: 2000, commissionPct: 6, transport: 1000, packing: 600 },
          { label: 'Direct', price: 2100, commissionPct: 0, transport: 2500, packing: 800 }
        ]
      });
    expect(okProfit.status).toBe(200);
    expect(okProfit.body.results[0].profit).toBe(6000);
    expect(okProfit.body.results[1].profit).toBe(8700);
  }, 15000);
});
