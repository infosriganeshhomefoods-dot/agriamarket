import { Router } from 'express';
import {
  getPriceHistory,
  comparePrices,
  getPriceSignals
} from '../controllers/marketController.js';
import { getForecast } from '../controllers/forecastController.js';

const router = Router();
router.get('/history', getPriceHistory);
router.get('/compare', comparePrices);
router.get('/signals', getPriceSignals);
router.get('/forecast', getForecast);

export default router;
