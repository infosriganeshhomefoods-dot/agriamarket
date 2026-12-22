const express = require('express');
const { z } = require('zod');
const { InsuranceDraft } = require('../models');
const { requireAuth, requireRole } = require('../middleware/auth');
const { validate } = require('../validators/auth');

const router = express.Router();

const OFFICIAL_PMFBY_URL = 'https://pmfby.gov.in/';

const draftSchema = z.object({
  crop: z.string().trim().min(1),
  season: z.enum(['kharif', 'rabi', 'annual']),
  year: z.number().int().min(2020).max(2100),
  surveyNumber: z.string().trim().min(1),
  areaAcres: z.number().positive(),
  village: z.string().trim().min(1),
  sowingDate: z.string(),
});

router.post('/insurance/drafts', requireAuth, requireRole('farmer'), validate(draftSchema), async (req, res, next) => {
  try {
    const draft = await InsuranceDraft.create({
      ...req.validated,
      sowingDate: new Date(req.validated.sowingDate),
      farmerId: req.user._id,
      status: 'draft',
    });
    return res.status(201).json(draft);
  } catch (err) {
    return next(err);
  }
});

router.get('/insurance/drafts/:id', requireAuth, requireRole('farmer'), async (req, res, next) => {
  try {
    const draft = await InsuranceDraft.findById(req.params.id);
    if (!draft) return res.status(404).json({ message: 'Insurance draft not found' });
    if (String(draft.farmerId) !== String(req.user._id)) {
      return res.status(403).json({ message: 'Forbidden' });
    }
    return res.json({
      draft,
      officialUrl: OFFICIAL_PMFBY_URL,
      notice: 'Draft only — not yet submitted to the government portal.',
    });
  } catch (err) {
    return next(err);
  }
});

router.post('/insurance/drafts/:id/redirected', requireAuth, requireRole('farmer'), async (req, res, next) => {
  try {
    const draft = await InsuranceDraft.findById(req.params.id);
    if (!draft) return res.status(404).json({ message: 'Insurance draft not found' });
    if (String(draft.farmerId) !== String(req.user._id)) {
      return res.status(403).json({ message: 'Forbidden' });
    }
    draft.status = 'redirected';
    await draft.save();
    return res.json({
      draft,
      officialUrl: OFFICIAL_PMFBY_URL,
      submitted: false,
      notice: 'Redirected to PMFBY portal. Complete final submission on pmfby.gov.in.',
    });
  } catch (err) {
    return next(err);
  }
});

module.exports = router;
