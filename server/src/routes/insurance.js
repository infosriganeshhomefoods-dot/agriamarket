import { Router } from 'express';
import { authenticate, allow } from '../middleware/auth.js';
import { createDraft, getDraft, markRedirected } from '../controllers/insuranceController.js';

const router = Router();
router.post('/drafts', authenticate, allow('farmer'), createDraft);
router.get('/drafts/:id', authenticate, allow('farmer'), getDraft);
router.post('/drafts/:id/redirected', authenticate, allow('farmer'), markRedirected);

export default router;
