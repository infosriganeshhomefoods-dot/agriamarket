import { Router } from 'express';
import { authenticate, allow } from '../middleware/auth.js';
import { compareProfit } from '../controllers/profitController.js';

const router = Router();
router.post('/compare', authenticate, allow('farmer'), compareProfit);

export default router;
