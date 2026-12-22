import crypto from 'crypto';
import bcrypt from 'bcrypt';
import mongoose from 'mongoose';
import Device from '../models/Device.js';
import Reading from '../models/Reading.js';
import { createDeviceSchema, readingSchema } from '../validators/iot.js';

export async function createDevice(req, res, next) {
  try {
    const parsed = createDeviceSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ message: 'Invalid input' });
    }

    const deviceKey = crypto.randomBytes(24).toString('hex');
    const keyHash = await bcrypt.hash(deviceKey, 12);

    const device = await Device.create({
      ownerId: req.user.id,
      name: parsed.data.name,
      keyHash,
      active: true
    });

    return res.status(201).json({
      id: device.id,
      name: device.name,
      deviceKey,
      notice: 'Save this device key now; it will not be shown again.'
    });
  } catch (err) {
    return next(err);
  }
}

export async function listDevices(req, res, next) {
  try {
    const devices = await Device.find({ ownerId: req.user.id }).sort({ createdAt: -1 }).lean();
    return res.json({ items: devices });
  } catch (err) {
    return next(err);
  }
}

export async function revokeDevice(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(404).json({ message: 'Device not found' });
    }
    const device = await Device.findById(req.params.id);
    if (!device) return res.status(404).json({ message: 'Device not found' });
    if (String(device.ownerId) !== String(req.user.id)) {
      return res.status(403).json({ message: 'Forbidden' });
    }

    device.active = false;
    await device.save();
    return res.json({ message: 'Device revoked', id: device.id });
  } catch (err) {
    return next(err);
  }
}

export async function ingestReading(req, res, next) {
  try {
    const id = req.get('x-device-id') || '';
    const key = req.get('x-device-key') || '';
    if (!mongoose.isValidObjectId(id) || !key) {
      return res.status(401).json({ message: 'Invalid device credentials' });
    }

    const device = await Device.findById(id).select('+keyHash');
    if (!device || !device.active || !(await bcrypt.compare(key, device.keyHash))) {
      return res.status(401).json({ message: 'Invalid device credentials' });
    }

    const parsed = readingSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        message: 'Out of range sensor values',
        fields: parsed.error.issues.map((i) => ({ field: i.path.join('.'), message: i.message }))
      });
    }

    const now = new Date();
    const reading = await Reading.create({
      deviceId: device._id,
      at: now,
      ...parsed.data
    });
    device.lastSeenAt = now;
    await device.save();

    return res.status(201).json({ id: reading.id, at: reading.at });
  } catch (err) {
    return next(err);
  }
}

export async function getDeviceReadings(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(404).json({ message: 'Device not found' });
    }
    const device = await Device.findById(req.params.id).lean();
    if (!device) return res.status(404).json({ message: 'Device not found' });
    if (String(device.ownerId) !== String(req.user.id)) {
      return res.status(403).json({ message: 'Forbidden' });
    }

    const filter = { deviceId: device._id };
    if (req.query.from || req.query.to) {
      const range = {};
      if (req.query.from) {
        const d = new Date(String(req.query.from));
        if (!Number.isNaN(d.getTime())) range.$gte = d;
      }
      if (req.query.to) {
        const d = new Date(String(req.query.to));
        if (!Number.isNaN(d.getTime())) range.$lte = d;
      }
      if (Object.keys(range).length > 0) filter.at = mongoose.trusted(range);
    }

    const items = await Reading.find(filter).sort({ at: -1 }).limit(50).lean();
    return res.json({ deviceId: device._id, items: items.reverse() });
  } catch (err) {
    return next(err);
  }
}
