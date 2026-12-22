import Buyer from '../models/Buyer.js';
import { createBuyerSchema } from '../validators/marketplace.js';

export async function submitBuyerProfile(req, res, next) {
  try {
    const parsed = createBuyerSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        message: 'Invalid input',
        fields: parsed.error.issues.map((i) => ({ field: i.path.join('.'), message: i.message }))
      });
    }

    if (await Buyer.exists({ userId: req.user.id })) {
      return res.status(409).json({ message: 'Buyer profile already exists' });
    }

    const buyer = await Buyer.create({
      ...parsed.data,
      userId: req.user.id,
      verified: false
    });

    return res.status(201).json(buyer);
  } catch (err) {
    return next(err);
  }
}

export async function listVerifiedBuyers(req, res, next) {
  try {
    const limit = Math.min(Number(req.query.limit) || 20, 50);
    const page = Math.max(Number(req.query.page) || 1, 1);

    const filter = { verified: true };
    if (req.query.crop) {
      filter.cropsWanted = new RegExp(`^${String(req.query.crop).trim()}$`, 'i');
    }

    const [items, total] = await Promise.all([
      Buyer.find(filter)
        .sort({ verifiedAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .select('company cropsWanted location verified verifiedAt contactName')
        .lean(),
      Buyer.countDocuments(filter)
    ]);

    return res.json({ page, limit, total, items });
  } catch (err) {
    return next(err);
  }
}

export async function getMyBuyerProfile(req, res, next) {
  try {
    const buyer = await Buyer.findOne({ userId: req.user.id }).lean();
    if (!buyer) {
      return res.status(404).json({ message: 'Buyer profile not found' });
    }
    return res.json(buyer);
  } catch (err) {
    return next(err);
  }
}
