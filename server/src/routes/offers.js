import { Router } from 'express';
import { authenticate, allow } from '../middleware/auth.js';
import {
  createOffer,
  listOffers,
  respondOffer,
  getOfferContact,
  updateOfferProgress
} from '../controllers/offerController.js';

const router = Router();
router.post('/', authenticate, allow('buyer'), createOffer);
router.get('/', authenticate, allow('farmer', 'buyer'), listOffers);
router.patch('/:id', authenticate, allow('farmer', 'buyer'), respondOffer);
router.get('/:id/contact', authenticate, allow('farmer', 'buyer'), getOfferContact);
router.patch('/:id/progress', authenticate, allow('farmer', 'buyer'), updateOfferProgress);

export default router;
