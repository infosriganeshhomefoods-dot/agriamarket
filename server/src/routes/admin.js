const express = require('express');
const { Buyer, Storage, Guidance, CropRule, Price, Forecast, AuditLog } = require('../models');
const { requireAuth, requireRole } = require('../middleware/auth');

const router = express.Router();

router.use('/admin', requireAuth, requireRole('admin'));

router.get('/admin/buyers/pending', async (req, res, next) => {
  try {
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 20));
    const items = await Buyer.find({ verified: false, rejectionReason: { $exists: false } })
      .populate('userId', 'name phone district')
      .skip((page - 1) * limit)
      .limit(limit);
    return res.json({ page, items });
  } catch (err) {
    return next(err);
  }
});

router.patch('/admin/buyers/:id/verify', async (req, res, next) => {
  try {
    const { decision, reason } = req.body;
    if (!['approve', 'reject'].includes(decision)) {
      return res.status(400).json({ message: 'decision must be approve or reject' });
    }
    if (decision === 'reject' && !String(reason || '').trim()) {
      return res.status(400).json({ message: 'Reason is required when rejecting a buyer' });
    }
    const buyer = await Buyer.findById(req.params.id);
    if (!buyer) return res.status(404).json({ message: 'Buyer not found' });
    buyer.verified = decision === 'approve';
    buyer.verifiedBy = req.user._id;
    buyer.verifiedAt = new Date();
    buyer.rejectionReason = decision === 'reject' ? String(reason).trim() : undefined;
    await buyer.save();
    await AuditLog.create({
      actor: req.user._id,
      action: `buyer.${decision}`,
      target: String(buyer._id),
      ip: req.ip,
    });
    return res.json(buyer);
  } catch (err) {
    return next(err);
  }
});

router.post('/admin/storage', async (req, res, next) => {
  try {
    const { name, type, lat, lng, district, contact, capacity, sourceUrl } = req.body;
    if (!sourceUrl) return res.status(400).json({ message: 'sourceUrl is required' });
    const item = await Storage.create({
      name,
      type,
      geo: { type: 'Point', coordinates: [Number(lng), Number(lat)] },
      district,
      contact,
      capacity,
      sourceUrl,
    });
    await AuditLog.create({ actor: req.user._id, action: 'storage.create', target: String(item._id), ip: req.ip });
    return res.status(201).json(item);
  } catch (err) {
    return next(err);
  }
});

router.put('/admin/guidance/:crop', async (req, res, next) => {
  try {
    const { harvestSigns, preservation, storageTemp, moisture, source, reviewedBy, published } = req.body;
    if (!source) return res.status(400).json({ message: 'source is required' });
    const item = await Guidance.findOneAndUpdate(
      { crop: req.params.crop },
      { harvestSigns, preservation, storageTemp, moisture, source, reviewedBy, published: Boolean(published) },
      { upsert: true, new: true, runValidators: true }
    );
    await AuditLog.create({ actor: req.user._id, action: 'guidance.update', target: req.params.crop, ip: req.ip });
    return res.json(item);
  } catch (err) {
    return next(err);
  }
});

router.put('/admin/rules/:crop', async (req, res, next) => {
  try {
    const { parameter, low, high, unit, source, reviewedBy } = req.body;
    if (!source) return res.status(400).json({ message: 'source is required' });
    if (Number(low) >= Number(high)) {
      return res.status(400).json({ message: 'low must be less than high' });
    }
    const item = await CropRule.findOneAndUpdate(
      { crop: req.params.crop, parameter },
      { low: Number(low), high: Number(high), unit, source, reviewedBy },
      { upsert: true, new: true, runValidators: true }
    );
    await AuditLog.create({ actor: req.user._id, action: 'rule.update', target: `${req.params.crop}:${parameter}`, ip: req.ip });
    return res.json(item);
  } catch (err) {
    return next(err);
  }
});

router.get('/admin/monitoring', async (_req, res, next) => {
  try {
    const latestPrice = await Price.findOne().sort({ date: -1 });
    const latestForecast = await Forecast.findOne().sort({ madeOn: -1 });
    return res.json({
      latestPriceDate: latestPrice ? latestPrice.date : null,
      latestForecastDate: latestForecast ? latestForecast.madeOn : null,
      latestMetrics: latestForecast ? latestForecast.metrics : null,
    });
  } catch (err) {
    return next(err);
  }
});

router.get('/admin/audit', async (req, res, next) => {
  try {
    const filter = {};
    if (req.query.actor) filter.actor = req.query.actor;
    const items = await AuditLog.find(filter).sort({ at: -1 }).limit(50);
    return res.json({ items });
  } catch (err) {
    return next(err);
  }
});

module.exports = router;
