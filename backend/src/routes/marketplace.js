const express = require('express');
const { z } = require('zod');
const { Buyer, Listing, Requirement, Offer, Report, AuditLog } = require('../models');
const { requireAuth, requireRole } = require('../middleware/auth');
const { validate } = require('../validators/auth');
const { calcProfitOption, calcMatchScore } = require('../utils/formulas');

const router = express.Router();

const listingSchema = z.object({
  crop: z.string().trim().min(1),
  variety: z.string().trim().optional(),
  quantity: z.number().positive(),
  expectedPrice: z.number().positive(),
  harvestDate: z.string().optional(),
  location: z
    .object({
      type: z.literal('Point').optional(),
      coordinates: z.tuple([z.number(), z.number()]),
    })
    .optional(),
});

const buyerSchema = z.object({
  company: z.string().trim().min(2),
  licenceRef: z.string().trim().optional(),
  gstin: z.string().trim().optional(),
  contactName: z.string().trim().optional(),
  cropsWanted: z.array(z.string().trim()).min(1),
  location: z
    .object({
      coordinates: z.tuple([z.number(), z.number()]),
    })
    .optional(),
});

const requirementSchema = z.object({
  crop: z.string().trim().min(1),
  quantity: z.number().positive(),
  price: z.number().positive(),
  qualityNotes: z.string().trim().optional(),
  validTill: z.string(),
});

const offerSchema = z.object({
  listingId: z.string().min(1),
  price: z.number().positive(),
  quantity: z.number().positive(),
  requirementId: z.string().optional(),
});

const profitSchema = z.object({
  qty: z.number().positive(),
  cultivationCost: z.number().min(0).default(0),
  options: z
    .array(
      z.object({
        label: z.string().min(1),
        price: z.number().min(0),
        commissionPct: z.number().min(0).max(100).default(0),
        fees: z.number().min(0).default(0),
        transport: z.number().min(0).default(0),
        packing: z.number().min(0).default(0),
        storage: z.number().min(0).default(0),
      })
    )
    .min(1),
});

router.post('/listings', requireAuth, requireRole('farmer'), validate(listingSchema), async (req, res, next) => {
  try {
    const body = req.validated;
    const listing = await Listing.create({
      ...body,
      harvestDate: body.harvestDate ? new Date(body.harvestDate) : undefined,
      farmerId: req.user._id,
    });
    return res.status(201).json(listing);
  } catch (err) {
    return next(err);
  }
});

router.get('/listings', requireAuth, async (req, res, next) => {
  try {
    const { crop, status } = req.query;
    const filter = {};
    if (crop) filter.crop = crop;
    if (req.user.role === 'farmer') {
      filter.farmerId = req.user._id;
      if (status) filter.status = status;
    } else {
      filter.status = 'open';
    }
    const items = await Listing.find(filter).sort({ createdAt: -1 }).limit(50);
    return res.json({ items });
  } catch (err) {
    return next(err);
  }
});

router.patch('/listings/:id', requireAuth, requireRole('farmer'), async (req, res, next) => {
  try {
    const listing = await Listing.findById(req.params.id);
    if (!listing) return res.status(404).json({ message: 'Listing not found' });
    if (String(listing.farmerId) !== String(req.user._id)) {
      return res.status(403).json({ message: 'Forbidden' });
    }
    if (listing.status === 'sold') {
      return res.status(409).json({ message: 'Sold listing cannot be edited' });
    }
    const allowed = ['quantity', 'expectedPrice', 'variety', 'status'];
    for (const k of allowed) {
      if (req.body[k] !== undefined) listing[k] = req.body[k];
    }
    await listing.save();
    return res.json(listing);
  } catch (err) {
    return next(err);
  }
});

router.delete('/listings/:id', requireAuth, requireRole('farmer'), async (req, res, next) => {
  try {
    const listing = await Listing.findById(req.params.id);
    if (!listing) return res.status(404).json({ message: 'Listing not found' });
    if (String(listing.farmerId) !== String(req.user._id)) {
      return res.status(403).json({ message: 'Forbidden' });
    }
    listing.status = 'closed';
    await listing.save();
    return res.json({ message: 'Listing closed', listing });
  } catch (err) {
    return next(err);
  }
});

router.post('/buyers', requireAuth, requireRole('buyer'), validate(buyerSchema), async (req, res, next) => {
  try {
    const existing = await Buyer.findOne({ userId: req.user._id });
    if (existing) return res.status(409).json({ message: 'Buyer profile already submitted' });
    const buyer = await Buyer.create({ ...req.validated, userId: req.user._id, verified: false });
    return res.status(201).json(buyer);
  } catch (err) {
    return next(err);
  }
});

router.get('/buyers', async (req, res, next) => {
  try {
    const filter = { verified: true };
    if (req.query.crop) filter.cropsWanted = req.query.crop;
    const items = await Buyer.find(filter).limit(50);
    return res.json({ items });
  } catch (err) {
    return next(err);
  }
});

router.post('/requirements', requireAuth, requireRole('buyer'), validate(requirementSchema), async (req, res, next) => {
  try {
    const buyer = await Buyer.findOne({ userId: req.user._id });
    if (!buyer || !buyer.verified) {
      return res.status(403).json({ message: 'Only verified buyers can post requirements' });
    }
    const validTill = new Date(req.validated.validTill);
    if (Number.isNaN(validTill.getTime()) || validTill <= new Date()) {
      return res.status(400).json({ message: 'validTill must be a future date' });
    }
    const item = await Requirement.create({ ...req.validated, validTill, buyerId: buyer._id });
    return res.status(201).json(item);
  } catch (err) {
    return next(err);
  }
});

router.get('/requirements', async (req, res, next) => {
  try {
    const filter = { status: 'open', validTill: { $gt: new Date() } };
    if (req.query.crop) filter.crop = req.query.crop;
    const items = await Requirement.find(filter).populate('buyerId', 'company verified cropsWanted').limit(50);
    return res.json({ items });
  } catch (err) {
    return next(err);
  }
});

router.get('/listings/:id/matches', requireAuth, requireRole('farmer'), async (req, res, next) => {
  try {
    const listing = await Listing.findById(req.params.id);
    if (!listing) return res.status(404).json({ message: 'Listing not found' });
    if (String(listing.farmerId) !== String(req.user._id)) {
      return res.status(403).json({ message: 'Forbidden' });
    }
    const reqs = await Requirement.find({
      crop: listing.crop,
      status: 'open',
      validTill: { $gt: new Date() },
    }).populate('buyerId', 'company verified');

    const matches = reqs
      .filter((r) => r.buyerId && r.buyerId.verified)
      .map((r) => {
        const priceScore = Math.min(1, r.price / listing.expectedPrice);
        const quantityFitScore = Math.min(1, r.quantity / listing.quantity);
        const score = calcMatchScore({
          priceScore,
          distanceScore: 0.75,
          quantityFitScore,
          historyScore: 0.8,
        });
        return {
          requirementId: r._id,
          buyerId: r.buyerId._id,
          company: r.buyerId.company,
          offeredPrice: r.price,
          wantedQty: r.quantity,
          score,
        };
      })
      .sort((a, b) => b.score.total - a.score.total);

    return res.json({ matches });
  } catch (err) {
    return next(err);
  }
});

router.post('/offers', requireAuth, requireRole('buyer'), validate(offerSchema), async (req, res, next) => {
  try {
    const buyer = await Buyer.findOne({ userId: req.user._id });
    if (!buyer || !buyer.verified) {
      return res.status(403).json({ message: 'Only verified buyers can send offers' });
    }
    const listing = await Listing.findById(req.validated.listingId);
    if (!listing || listing.status !== 'open') {
      return res.status(404).json({ message: 'Open listing not found' });
    }
    if (req.validated.quantity > listing.quantity) {
      return res.status(400).json({ message: 'Offer quantity cannot exceed listing quantity' });
    }
    const offer = await Offer.create({
      listingId: listing._id,
      buyerId: buyer._id,
      requirementId: req.validated.requirementId,
      price: req.validated.price,
      quantity: req.validated.quantity,
      history: [{ actor: 'buyer', action: 'sent', price: req.validated.price }],
    });
    return res.status(201).json(offer);
  } catch (err) {
    return next(err);
  }
});

router.get('/offers', requireAuth, requireRole('farmer', 'buyer'), async (req, res, next) => {
  try {
    let filter = {};
    if (req.user.role === 'buyer') {
      const buyer = await Buyer.findOne({ userId: req.user._id });
      if (!buyer) return res.json({ items: [] });
      filter.buyerId = buyer._id;
    } else {
      const myListingIds = await Listing.find({ farmerId: req.user._id }).distinct('_id');
      filter.listingId = { $in: myListingIds };
    }
    if (req.query.status) filter.status = req.query.status;
    const items = await Offer.find(filter).sort({ createdAt: -1 }).limit(50);
    return res.json({ items });
  } catch (err) {
    return next(err);
  }
});

async function loadParticipantOffer(offerId, user) {
  const offer = await Offer.findById(offerId).populate('listingId');
  if (!offer) return { error: 404, message: 'Offer not found' };
  const isFarmer = offer.listingId && String(offer.listingId.farmerId) === String(user._id);
  const buyer = await Buyer.findOne({ userId: user._id });
  const isBuyer = buyer && String(offer.buyerId) === String(buyer._id);
  if (!isFarmer && !isBuyer) return { error: 403, message: 'Forbidden' };
  return { offer, actorRole: isFarmer ? 'farmer' : 'buyer' };
}

router.patch('/offers/:id', requireAuth, requireRole('farmer', 'buyer'), async (req, res, next) => {
  try {
    const { action, price } = req.body;
    if (!['accept', 'reject', 'counter'].includes(action)) {
      return res.status(400).json({ message: 'Invalid offer action' });
    }
    const { offer, actorRole, error, message } = await loadParticipantOffer(req.params.id, req.user);
    if (error) return res.status(error).json({ message });
    if (offer.status === 'accepted' || offer.status === 'rejected') {
      return res.status(409).json({ message: `Offer already ${offer.status}` });
    }
    if (action === 'accept') {
      offer.status = 'accepted';
    } else if (action === 'reject') {
      offer.status = 'rejected';
    } else {
      if (!price || Number(price) <= 0) return res.status(400).json({ message: 'Valid counter price required' });
      offer.status = 'countered';
      offer.price = Number(price);
    }
    offer.history.push({ actor: actorRole, action, price: offer.price });
    await offer.save();
    await AuditLog.create({ actor: req.user._id, action: `offer.${action}`, target: String(offer._id), ip: req.ip });
    return res.json(offer);
  } catch (err) {
    return next(err);
  }
});

router.get('/offers/:id/contact', requireAuth, requireRole('farmer', 'buyer'), async (req, res, next) => {
  try {
    const { offer, error, message } = await loadParticipantOffer(req.params.id, req.user);
    if (error) return res.status(error).json({ message });
    if (offer.status !== 'accepted') {
      return res.status(403).json({ message: 'Contacts are shared only after offer acceptance' });
    }
    const listing = await Listing.findById(offer.listingId._id).populate('farmerId', 'name phone district');
    const buyer = await Buyer.findById(offer.buyerId).populate('userId', 'name phone');
    return res.json({
      farmer: { name: listing.farmerId.name, phone: listing.farmerId.phone, district: listing.farmerId.district },
      buyer: { company: buyer.company, name: buyer.userId.name, phone: buyer.userId.phone },
    });
  } catch (err) {
    return next(err);
  }
});

router.patch('/offers/:id/progress', requireAuth, requireRole('farmer', 'buyer'), async (req, res, next) => {
  try {
    const { offer, error, message } = await loadParticipantOffer(req.params.id, req.user);
    if (error) return res.status(error).json({ message });
    if (offer.status !== 'accepted') {
      return res.status(409).json({ message: 'Progress can only be updated on accepted offers' });
    }
    if (['pending', 'delivered'].includes(req.body.delivery)) offer.delivery = req.body.delivery;
    if (['pending', 'paid'].includes(req.body.payment)) offer.payment = req.body.payment;
    await offer.save();
    return res.json(offer);
  } catch (err) {
    return next(err);
  }
});

router.post('/reports', requireAuth, requireRole('farmer', 'buyer'), async (req, res, next) => {
  try {
    const { offerId, reason } = req.body;
    if (!offerId || !reason) return res.status(400).json({ message: 'offerId and reason are required' });
    const { error, message } = await loadParticipantOffer(offerId, req.user);
    if (error) return res.status(error).json({ message });
    const report = await Report.create({ raisedBy: req.user._id, offerId, reason });
    return res.status(201).json(report);
  } catch (err) {
    return next(err);
  }
});

router.post('/profit/compare', requireAuth, requireRole('farmer'), validate(profitSchema), (req, res) => {
  const { qty, cultivationCost, options } = req.validated;
  const results = options.map((opt) => ({
    label: opt.label,
    ...calcProfitOption({ ...opt, qty, cultivationCost }),
  }));
  return res.json({ qty, cultivationCost, results });
});

module.exports = router;
