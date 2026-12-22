import { Router } from 'express';
import { authenticate, allow } from '../middleware/auth.js';
import { getNearbyStorage, decideStoreOrSell } from '../controllers/storageController.js';

const router = Router();
router.get('/nearby', getNearbyStorage);
router.post('/decision', authenticate, allow('farmer'), decideStoreOrSell);

export default router;
