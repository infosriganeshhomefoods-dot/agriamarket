import { Router } from 'express';
import { authenticate, allow } from '../middleware/auth.js';
import { upsertCropRules } from '../controllers/adminContentController.js';

const router = Router();
router.put('/rules/:crop', authenticate, allow('admin'), upsertCropRules);

export default router;
