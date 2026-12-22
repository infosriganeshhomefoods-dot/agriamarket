import mongoose from 'mongoose';
import Offer from '../models/Offer.js';
import Listing from '../models/Listing.js';
import Buyer from '../models/Buyer.js';
import AuditLog from '../models/AuditLog.js';
import {
  createOfferSchema,
  respondOfferSchema,
  offerProgressSchema
} from '../validators/marketplace.js';

async function isParticipant(offer, user) {
  const listing = await Listing.findById(offer.listingId).select('farmerId');
  const buyer = await Buyer.findById(offer.buyerId).select('userId');
  const isFarmer = listing && String(listing.farmerId) === String(user.id);
  const isBuyer = buyer && String(buyer.userId) === String(user.id);
  return { ok: Boolean(isFarmer || isBuyer), isFarmer, isBuyer, listing, buyer };
}

export async function createOffer(req, res, next) {
  try {
    const buyer = await Buyer.findOne({ userId: req.user.id });
    if (!buyer || !buyer.verified) {
      return res.status(403).json({ message: 'Buyer verification required' });
    }

    const parsed = createOfferSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ message: 'Invalid input' });
    }

    if (!mongoose.isValidObjectId(parsed.data.listingId)) {
      return res.status(404).json({ message: 'Listing not found' });
    }
    const listing = await Listing.findById(parsed.data.listingId);
    if (!listing || listing.status !== 'open') {
      return res.status(404).json({ message: 'Open listing not found' });
    }

    if (parsed.data.quantity > listing.quantity) {
      return res.status(400).json({ message: 'Offer quantity exceeds listing quantity' });
    }

    const offer = await Offer.create({
      listingId: listing._id,
      buyerId: buyer._id,
      requirementId: parsed.data.requirementId,
      price: parsed.data.price,
      quantity: parsed.data.quantity,
      status: 'sent',
      history: [{ actor: req.user.id, action: 'sent', price: parsed.data.price, at: new Date() }]
    });

    return res.status(201).json(offer);
  } catch (err) {
    return next(err);
  }
}

export async function listOffers(req, res, next) {
  try {
    const limit = Math.min(Number(req.query.limit) || 20, 50);
    const page = Math.max(Number(req.query.page) || 1, 1);

    let filter = {};
    if (req.user.role === 'farmer') {
      const myListings = await Listing.find({ farmerId: req.user.id }).select('_id').lean();
      filter.listingId = { $in: myListings.map((l) => l._id) };
    } else if (req.user.role === 'buyer') {
      const buyer = await Buyer.findOne({ userId: req.user.id }).select('_id').lean();
      if (!buyer) return res.json({ page, limit, total: 0, items: [] });
      filter.buyerId = buyer._id;
    }

    if (req.query.status) {
      filter.status = String(req.query.status);
    }

    const [items, total] = await Promise.all([
      Offer.find(filter)
        .sort({ updatedAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .populate('listingId', 'crop variety quantity status')
        .populate('buyerId', 'company verified')
        .lean(),
      Offer.countDocuments(filter)
    ]);

    return res.json({ page, limit, total, items });
  } catch (err) {
    return next(err);
  }
}

export async function respondOffer(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(404).json({ message: 'Offer not found' });
    }
    const offer = await Offer.findById(req.params.id);
    if (!offer) return res.status(404).json({ message: 'Offer not found' });

    const part = await isParticipant(offer, req.user);
    if (!part.ok) return res.status(403).json({ message: 'Forbidden' });

    if (offer.status === 'accepted' || offer.status === 'rejected' || offer.status === 'expired') {
      return res.status(409).json({ message: `Offer already ${offer.status}` });
    }

    const parsed = respondOfferSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ message: 'Invalid input' });
    }

    const { action, price } = parsed.data;
    if (action === 'accept') {
      offer.status = 'accepted';
      if (part.listing) {
        part.listing.status = 'reserved';
        await part.listing.save();
      }
    } else if (action === 'reject') {
      offer.status = 'rejected';
    } else if (action === 'counter') {
      offer.status = 'countered';
      offer.price = price;
    }

    offer.history.push({
      actor: req.user.id,
      action,
      price: price || offer.price,
      at: new Date()
    });
    await offer.save();

    await AuditLog.create({
      actor: req.user.id,
      action: `OFFER_${action.toUpperCase()}`,
      target: `Offer:${offer.id}`,
      ip: req.ip
    });

    return res.json(offer);
  } catch (err) {
    return next(err);
  }
}

export async function getOfferContact(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(404).json({ message: 'Offer not found' });
    }
    const offer = await Offer.findById(req.params.id).lean();
    if (!offer) return res.status(404).json({ message: 'Offer not found' });

    const part = await isParticipant(offer, req.user);
    if (!part.ok) return res.status(403).json({ message: 'Forbidden' });

    // T11: phone stays hidden until offer acceptance
    if (offer.status !== 'accepted') {
      return res.status(403).json({ message: 'Contacts are shared only after offer acceptance' });
    }

    const listing = await Listing.findById(offer.listingId).populate('farmerId', 'name phone district mandal').lean();
    const buyer = await Buyer.findById(offer.buyerId).populate('userId', 'name phone').lean();

    return res.json({
      offerId: offer._id,
      farmer: {
        name: listing?.farmerId?.name,
        phone: listing?.farmerId?.phone,
        district: listing?.farmerId?.district,
        mandal: listing?.farmerId?.mandal
      },
      buyer: {
        company: buyer?.company,
        contactName: buyer?.contactName || buyer?.userId?.name,
        phone: buyer?.userId?.phone
      }
    });
  } catch (err) {
    return next(err);
  }
}

export async function updateOfferProgress(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(404).json({ message: 'Offer not found' });
    }
    const offer = await Offer.findById(req.params.id);
    if (!offer) return res.status(404).json({ message: 'Offer not found' });

    const part = await isParticipant(offer, req.user);
    if (!part.ok) return res.status(403).json({ message: 'Forbidden' });

    if (offer.status !== 'accepted') {
      return res.status(409).json({ message: 'Progress only allowed on accepted offers' });
    }

    const parsed = offerProgressSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ message: 'Invalid input' });
    }

    if (parsed.data.delivery) offer.delivery = parsed.data.delivery;
    if (parsed.data.payment) offer.payment = parsed.data.payment;
    if (offer.delivery === 'delivered' && offer.payment === 'paid' && part.listing) {
      part.listing.status = 'sold';
      await part.listing.save();
    }

    await offer.save();
    return res.json(offer);
  } catch (err) {
    return next(err);
  }
}
