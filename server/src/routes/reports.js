import { Router } from 'express';
import { authenticate, allow } from '../middleware/auth.js';
import { createReport } from '../controllers/reportController.js';

const router = Router();
router.post('/', authenticate, allow('farmer', 'buyer'), createReport);

export default router;
