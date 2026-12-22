import axios from 'axios';
import Diagnosis from '../models/Diagnosis.js';
import { SUPPORTED_CROPS } from '../utils/signals.js';

export async function checkLeaf(req, res, next) {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'JPG or PNG only' });
    }

    const rawCrop = String(req.body?.crop || '').trim();
    const crop = SUPPORTED_CROPS.find((c) => c.toLowerCase() === rawCrop.toLowerCase());
    if (!crop) {
      return res.status(400).json({ message: 'Unsupported crop' });
    }

    const form = new FormData();
    form.append('file', new Blob([req.file.buffer], { type: req.file.mimetype }), req.file.originalname || 'leaf.jpg');

    const mlUrl = process.env.ML_URL || 'http://localhost:8000';
    let mlData;
    try {
      const resp = await axios.post(`${mlUrl}/leaf`, form, {
        headers: { 'x-api-key': process.env.ML_API_KEY || '' },
        timeout: 20000
      });
      mlData = resp.data;
    } catch (err) {
      if (err.response?.status === 400) {
        return res.status(400).json({ message: 'Invalid image file' });
      }
      return res.status(503).json({ message: 'Leaf diagnosis service unavailable' });
    }

    const saved = await Diagnosis.create({
      farmerId: req.user.id,
      crop,
      imagePath: `private/leaf/${req.user.id}/${Date.now()}`,
      label: mlData.label,
      confidence: mlData.confidence
    });

    return res.status(201).json({
      id: saved.id,
      crop: saved.crop,
      label: saved.label,
      confidence: saved.confidence,
      uncertain: Boolean(mlData.uncertain),
      advice: mlData.advice,
      createdAt: saved.createdAt,
      disclaimer: 'Screening result only; not a confirmed laboratory diagnosis.'
    });
  } catch (err) {
    return next(err);
  }
}

export async function getHealthHistory(req, res, next) {
  try {
    const limit = Math.min(Number(req.query.limit) || 20, 50);
    const page = Math.max(Number(req.query.page) || 1, 1);

    const filter = { farmerId: req.user.id };
    const [items, total] = await Promise.all([
      Diagnosis.find(filter)
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),
      Diagnosis.countDocuments(filter)
    ]);

    return res.json({ page, limit, total, items });
  } catch (err) {
    return next(err);
  }
}
