import mongoose from 'mongoose';
import InsuranceDraft from '../models/InsuranceDraft.js';
import { insuranceDraftSchema } from '../validators/insurance.js';

const OFFICIAL_PMFBY_URL = 'https://pmfby.gov.in';

export async function createDraft(req, res, next) {
  try {
    const parsed = insuranceDraftSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        message: 'Invalid input',
        fields: parsed.error.issues.map((i) => ({ field: i.path.join('.'), message: i.message }))
      });
    }

    const draft = await InsuranceDraft.create({
      ...parsed.data,
      sowingDate: new Date(parsed.data.sowingDate),
      farmerId: req.user.id,
      status: 'ready'
    });

    return res.status(201).json({
      id: draft.id,
      status: draft.status,
      officialPortalUrl: OFFICIAL_PMFBY_URL,
      notice: 'Your details are prepared. The application is not yet submitted.'
    });
  } catch (err) {
    return next(err);
  }
}

export async function getDraft(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(404).json({ message: 'Draft not found' });
    }
    const draft = await InsuranceDraft.findById(req.params.id).lean();
    if (!draft) return res.status(404).json({ message: 'Draft not found' });

    if (String(draft.farmerId) !== String(req.user.id)) {
      return res.status(403).json({ message: 'Forbidden' });
    }

    return res.json({
      draft,
      officialPortalUrl: OFFICIAL_PMFBY_URL,
      notice: 'Your details are prepared. The application is not yet submitted.',
      premiumFacts: {
        kharifCapPct: 2,
        rabiCapPct: 1.5,
        annualHorticulturalCapPct: 5,
        authorityNote: 'Notified crops, areas, and cut-off dates vary by state and season; confirm on pmfby.gov.in.'
      }
    });
  } catch (err) {
    return next(err);
  }
}

export async function markRedirected(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(404).json({ message: 'Draft not found' });
    }
    const draft = await InsuranceDraft.findById(req.params.id);
    if (!draft) return res.status(404).json({ message: 'Draft not found' });

    if (String(draft.farmerId) !== String(req.user.id)) {
      return res.status(403).json({ message: 'Forbidden' });
    }

    draft.status = 'redirected';
    await draft.save();

    return res.json({
      id: draft.id,
      status: draft.status,
      officialPortalUrl: OFFICIAL_PMFBY_URL,
      notice: 'Redirected to official PMFBY portal. Application is not submitted inside this app.'
    });
  } catch (err) {
    return next(err);
  }
}
