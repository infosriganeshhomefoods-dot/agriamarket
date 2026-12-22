import { Router } from 'express';
import { authenticate, allow } from '../middleware/auth.js';
import {
  submitBuyerProfile,
  listVerifiedBuyers,
  getMyBuyerProfile
} from '../controllers/buyerController.js';

const router = Router();
router.post('/', authenticate, allow('buyer'), submitBuyerProfile);
router.get('/me', authenticate, allow('buyer'), getMyBuyerProfile);
router.get('/', listVerifiedBuyers);

export default router;
