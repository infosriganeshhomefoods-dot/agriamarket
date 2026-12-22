import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { authenticate, allow } from '../middleware/auth.js';
import {
  createDevice,
  listDevices,
  revokeDevice,
  ingestReading,
  getDeviceReadings
} from '../controllers/iotController.js';

const readingLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: process.env.NODE_ENV === 'test' ? 1000 : 30,
  standardHeaders: true,
  legacyHeaders: false
});

const router = Router();
router.post('/devices', authenticate, allow('farmer'), createDevice);
router.get('/devices', authenticate, allow('farmer'), listDevices);
router.delete('/devices/:id', authenticate, allow('farmer'), revokeDevice);
router.post('/readings', readingLimiter, ingestReading);
router.get('/devices/:id/readings', authenticate, allow('farmer'), getDeviceReadings);

export default router;
