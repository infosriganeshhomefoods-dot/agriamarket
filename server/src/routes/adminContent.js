import { Router } from 'express';
import { authenticate, allow } from '../middleware/auth.js';
import { upsertCropRules, addStorageFacility, upsertGuidance } from '../controllers/adminContentController.js';

const router = Router();
router.put('/rules/:crop', authenticate, allow('admin'), upsertCropRules);
router.post('/storage', authenticate, allow('admin'), addStorageFacility);
router.put('/guidance/:crop', authenticate, allow('admin'), upsertGuidance);

export default router;
