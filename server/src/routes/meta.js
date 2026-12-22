import { Router } from 'express';
import { getMetaCrops } from '../controllers/marketController.js';

const router = Router();
router.get('/crops', getMetaCrops);

export default router;
