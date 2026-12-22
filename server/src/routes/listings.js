import { Router } from 'express';
import { authenticate, allow } from '../middleware/auth.js';
import {
  createListing,
  listListings,
  updateListing,
  deleteListing,
  getListingMatches
} from '../controllers/listingController.js';

const router = Router();
router.post('/', authenticate, allow('farmer'), createListing);
router.get('/', authenticate, listListings);
router.patch('/:id', authenticate, allow('farmer'), updateListing);
router.delete('/:id', authenticate, allow('farmer'), deleteListing);
router.get('/:id/matches', authenticate, allow('farmer'), getListingMatches);

export default router;
