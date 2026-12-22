import mongoose from 'mongoose';
import Offer from '../models/Offer.js';
import Listing from '../models/Listing.js';
import Buyer from '../models/Buyer.js';
import Report from '../models/Report.js';
import { createReportSchema } from '../validators/marketplace.js';

export async function createReport(req, res, next) {
  try {
    const parsed = createReportSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ message: 'Invalid input' });
    }

    if (!mongoose.isValidObjectId(parsed.data.offerId)) {
      return res.status(404).json({ message: 'Offer not found' });
    }
    const offer = await Offer.findById(parsed.data.offerId).lean();
    if (!offer) return res.status(404).json({ message: 'Offer not found' });

    const [listing, buyer] = await Promise.all([
      Listing.findById(offer.listingId).select('farmerId').lean(),
      Buyer.findById(offer.buyerId).select('userId').lean()
    ]);

    const isParticipant =
      (listing && String(listing.farmerId) === String(req.user.id)) ||
      (buyer && String(buyer.userId) === String(req.user.id));

    if (!isParticipant) {
      return res.status(403).json({ message: 'Forbidden' });
    }

    const report = await Report.create({
      raisedBy: req.user.id,
      offerId: offer._id,
      reason: parsed.data.reason
    });

    return res.status(201).json(report);
  } catch (err) {
    return next(err);
  }
}
