import { Router } from 'express';
import { getGuidance } from '../controllers/guidanceController.js';

const router = Router();
router.get('/:crop', getGuidance);

export default router;
