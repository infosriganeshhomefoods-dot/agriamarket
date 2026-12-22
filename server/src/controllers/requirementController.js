import mongoose from 'mongoose';
import Buyer from '../models/Buyer.js';
import Requirement from '../models/Requirement.js';
import { createRequirementSchema } from '../validators/marketplace.js';

export async function createRequirement(req, res, next) {
  try {
    const buyer = await Buyer.findOne({ userId: req.user.id });
    if (!buyer || !buyer.verified) {
      return res.status(403).json({ message: 'Buyer verification required' });
    }

    const parsed = createRequirementSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        message: 'Invalid input',
        fields: parsed.error.issues.map((i) => ({ field: i.path.join('.'), message: i.message }))
      });
    }

    const reqDoc = await Requirement.create({
      ...parsed.data,
      validTill: new Date(parsed.data.validTill),
      buyerId: buyer._id
    });

    return res.status(201).json(reqDoc);
  } catch (err) {
    return next(err);
  }
}

export async function listRequirements(req, res, next) {
  try {
    const limit = Math.min(Number(req.query.limit) || 20, 50);
    const page = Math.max(Number(req.query.page) || 1, 1);

    const filter = {
      status: 'open',
      validTill: mongoose.trusted({ $gt: new Date() })
    };
    if (req.query.crop) {
      filter.crop = new RegExp(`^${String(req.query.crop).trim()}$`, 'i');
    }

    const [items, total] = await Promise.all([
      Requirement.find(filter)
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .populate('buyerId', 'company cropsWanted verified verifiedAt')
        .lean(),
      Requirement.countDocuments(filter)
    ]);

    return res.json({ page, limit, total, items });
  } catch (err) {
    return next(err);
  }
}
