import mongoose from 'mongoose';
import Buyer from '../models/Buyer.js';
import AuditLog from '../models/AuditLog.js';
import { verifyBuyerSchema } from '../validators/marketplace.js';

export async function listPendingBuyers(req, res, next) {
  try {
    const limit = Math.min(Number(req.query.limit) || 20, 50);
    const page = Math.max(Number(req.query.page) || 1, 1);

    const filter = { verified: false, rejectionReason: { $exists: false } };
    const [items, total] = await Promise.all([
      Buyer.find(filter)
        .sort({ createdAt: 1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .populate('userId', 'name phone district')
        .lean(),
      Buyer.countDocuments(filter)
    ]);

    return res.json({ page, limit, total, items });
  } catch (err) {
    return next(err);
  }
}

export async function verifyBuyer(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(404).json({ message: 'Buyer not found' });
    }
    const buyer = await Buyer.findById(req.params.id);
    if (!buyer) return res.status(404).json({ message: 'Buyer not found' });

    const parsed = verifyBuyerSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        message: 'Invalid input',
        fields: parsed.error.issues.map((i) => ({ field: i.path.join('.'), message: i.message }))
      });
    }

    if (parsed.data.decision === 'approve') {
      buyer.verified = true;
      buyer.verifiedBy = req.user.id;
      buyer.verifiedAt = new Date();
      buyer.rejectionReason = undefined;
    } else {
      buyer.verified = false;
      buyer.verifiedBy = req.user.id;
      buyer.verifiedAt = new Date();
      buyer.rejectionReason = parsed.data.reason;
    }

    await buyer.save();
    await AuditLog.create({
      actor: req.user.id,
      action: `BUYER_${parsed.data.decision.toUpperCase()}`,
      target: `Buyer:${buyer.id}`,
      ip: req.ip
    });

    return res.json(buyer);
  } catch (err) {
    return next(err);
  }
}
