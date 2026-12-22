import { Router } from 'express';
import { authenticate, allow } from '../middleware/auth.js';
import { listPendingBuyers, verifyBuyer } from '../controllers/adminBuyerController.js';

const router = Router();
router.get('/pending', authenticate, allow('admin'), listPendingBuyers);
router.patch('/:id/verify', authenticate, allow('admin'), verifyBuyer);

export default router;
