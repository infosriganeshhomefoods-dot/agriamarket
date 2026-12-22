const crypto = require('crypto');
const express = require('express');
const { z } = require('zod');
const { Device, Reading } = require('../models');
const { requireAuth, requireRole } = require('../middleware/auth');
const { iotLimiter } = require('../middleware/rateLimit');
const { validate } = require('../validators/auth');

const router = express.Router();

function hashKey(raw) {
  return crypto.createHash('sha256').update(raw).digest('hex');
}

const readingSchema = z.object({
  moisture: z.number().min(0).max(100),
  temp: z.number().min(-10).max(70),
  humidity: z.number().min(0).max(100),
  ph: z.number().min(0).max(14).optional(),
});

router.post('/iot/devices', requireAuth, requireRole('farmer'), async (req, res, next) => {
  try {
    const name = String(req.body.name || '').trim();
    if (!name) return res.status(400).json({ message: 'Device name is required' });
    const rawKey = `agm_${crypto.randomBytes(24).toString('hex')}`;
    const device = await Device.create({
      ownerId: req.user._id,
      name,
      keyHash: hashKey(rawKey),
      active: true,
    });
    return res.status(201).json({
      id: device._id,
      name: device.name,
      deviceKey: rawKey,
      note: 'Store this key now; it will not be shown again.',
    });
  } catch (err) {
    return next(err);
  }
});

router.delete('/iot/devices/:id', requireAuth, requireRole('farmer'), async (req, res, next) => {
  try {
    const device = await Device.findById(req.params.id);
    if (!device) return res.status(404).json({ message: 'Device not found' });
    if (String(device.ownerId) !== String(req.user._id)) {
      return res.status(403).json({ message: 'Forbidden' });
    }
    device.active = false;
    await device.save();
    return res.json({ message: 'Device revoked' });
  } catch (err) {
    return next(err);
  }
});

router.post('/iot/readings', iotLimiter, validate(readingSchema), async (req, res, next) => {
  try {
    const rawKey = req.headers['x-device-key'];
    if (!rawKey || typeof rawKey !== 'string') {
      return res.status(401).json({ message: 'Missing device key' });
    }
    const device = await Device.findOne({ keyHash: hashKey(rawKey), active: true });
    if (!device) {
      return res.status(401).json({ message: 'Invalid or revoked device key' });
    }
    const reading = await Reading.create({
      deviceId: device._id,
      at: new Date(),
      ...req.validated,
    });
    device.lastSeenAt = reading.at;
    await device.save();
    return res.status(201).json(reading);
  } catch (err) {
    return next(err);
  }
});

router.get('/iot/devices/:id/readings', requireAuth, requireRole('farmer'), async (req, res, next) => {
  try {
    const device = await Device.findById(req.params.id);
    if (!device) return res.status(404).json({ message: 'Device not found' });
    if (String(device.ownerId) !== String(req.user._id)) {
      return res.status(403).json({ message: 'Forbidden' });
    }
    const items = await Reading.find({ deviceId: device._id }).sort({ at: -1 }).limit(100);
    return res.json({ items });
  } catch (err) {
    return next(err);
  }
});

module.exports = router;
