import mongoose from 'mongoose';
import Listing from '../models/Listing.js';
import Requirement from '../models/Requirement.js';
import Buyer from '../models/Buyer.js';
import Offer from '../models/Offer.js';
import { createListingSchema, updateListingSchema } from '../validators/marketplace.js';
import { haversineKm, matchScore } from '../utils/formulas.js';

export async function createListing(req, res, next) {
  try {
    const parsed = createListingSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        message: 'Invalid input',
        fields: parsed.error.issues.map((i) => ({ field: i.path.join('.'), message: i.message }))
      });
    }

    const listing = await Listing.create({
      ...parsed.data,
      harvestDate: parsed.data.harvestDate ? new Date(parsed.data.harvestDate) : undefined,
      farmerId: req.user.id
    });

    return res.status(201).json(listing);
  } catch (err) {
    return next(err);
  }
}

export async function listListings(req, res, next) {
  try {
    const limit = Math.min(Number(req.query.limit) || 20, 50);
    const page = Math.max(Number(req.query.page) || 1, 1);

    const filter = {};
    if (req.query.crop) {
      filter.crop = new RegExp(`^${String(req.query.crop).trim()}$`, 'i');
    }

    if (req.user.role === 'farmer') {
      filter.farmerId = req.user.id;
      if (req.query.status) filter.status = String(req.query.status);
    } else {
      filter.status = 'open';
    }

    const [items, total] = await Promise.all([
      Listing.find(filter)
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .populate('farmerId', 'name district mandal')
        .lean(),
      Listing.countDocuments(filter)
    ]);

    return res.json({ page, limit, total, items });
  } catch (err) {
    return next(err);
  }
}

export async function updateListing(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(404).json({ message: 'Listing not found' });
    }
    const listing = await Listing.findById(req.params.id);
    if (!listing) return res.status(404).json({ message: 'Listing not found' });
    if (String(listing.farmerId) !== String(req.user.id)) {
      return res.status(403).json({ message: 'Forbidden' });
    }
    if (listing.status === 'sold') {
      return res.status(409).json({ message: 'Sold listing cannot be edited' });
    }

    const parsed = updateListingSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ message: 'Invalid input' });
    }

    Object.assign(listing, parsed.data);
    await listing.save();
    return res.json(listing);
  } catch (err) {
    return next(err);
  }
}

export async function deleteListing(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(404).json({ message: 'Listing not found' });
    }
    const listing = await Listing.findById(req.params.id);
    if (!listing) return res.status(404).json({ message: 'Listing not found' });
    if (String(listing.farmerId) !== String(req.user.id)) {
      return res.status(403).json({ message: 'Forbidden' });
    }

    listing.status = 'closed';
    await listing.save();
    return res.json({ message: 'Listing closed', id: listing.id });
  } catch (err) {
    return next(err);
  }
}

export async function getListingMatches(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(404).json({ message: 'Listing not found' });
    }
    const listing = await Listing.findById(req.params.id).lean();
    if (!listing) return res.status(404).json({ message: 'Listing not found' });
    if (String(listing.farmerId) !== String(req.user.id)) {
      return res.status(403).json({ message: 'Forbidden' });
    }

    const openReqs = await Requirement.find({
      crop: new RegExp(`^${listing.crop}$`, 'i'),
      status: 'open',
      validTill: mongoose.trusted({ $gt: new Date() })
    })
      .populate({
        path: 'buyerId',
        match: { verified: true },
        select: 'company cropsWanted location verifiedAt'
      })
      .lean();

    const validReqs = openReqs.filter((r) => r.buyerId);
    if (validReqs.length === 0) {
      return res.json({ listingId: listing._id, matches: [] });
    }

    const maxPrice = Math.max(...validReqs.map((r) => r.price), listing.expectedPrice || 1);
    const matches = await Promise.all(
      validReqs.map(async (r) => {
        const buyer = await Buyer.findById(r.buyerId._id).lean();
        const acceptedCount = await Offer.countDocuments({
          buyerId: r.buyerId._id,
          status: 'accepted'
        });

        const priceScore = maxPrice > 0 ? Math.min(1, r.price / maxPrice) : 0;
        const distKm = haversineKm(listing.location?.coordinates, buyer?.location?.coordinates);
        const distanceScore = distKm === null ? 0.5 : Math.max(0, 1 - distKm / 500);
        const qtyRatio = r.quantity > 0 ? Math.min(listing.quantity, r.quantity) / Math.max(listing.quantity, r.quantity) : 0;
        const historyScore = Math.min(1, 0.3 + acceptedCount * 0.2);

        const parts = {
          price: Number(priceScore.toFixed(3)),
          distance: Number(distanceScore.toFixed(3)),
          quantityFit: Number(qtyRatio.toFixed(3)),
          history: Number(historyScore.toFixed(3))
        };

        return {
          requirementId: r._id,
          buyerId: r.buyerId._id,
          company: r.buyerId.company,
          offeredPrice: r.price,
          wantedQuantity: r.quantity,
          distanceKm: distKm !== null ? Number(distKm.toFixed(1)) : null,
          score: matchScore(parts),
          parts
        };
      })
    );

    matches.sort((a, b) => b.score - a.score);
    return res.json({ listingId: listing._id, matches });
  } catch (err) {
    return next(err);
  }
}
