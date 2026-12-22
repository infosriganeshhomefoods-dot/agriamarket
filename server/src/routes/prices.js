import { Router } from 'express';
import {
  getPriceHistory,
  comparePrices,
  getPriceSignals
} from '../controllers/marketController.js';

const router = Router();
router.get('/history', getPriceHistory);
router.get('/compare', comparePrices);
router.get('/signals', getPriceSignals);

export default router;
