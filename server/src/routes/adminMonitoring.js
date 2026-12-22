import { Router } from 'express';
import { authenticate, allow } from '../middleware/auth.js';
import { getMonitoring, getAuditLogs } from '../controllers/adminMonitoringController.js';

const router = Router();
router.get('/monitoring', authenticate, allow('admin'), getMonitoring);
router.get('/audit', authenticate, allow('admin'), getAuditLogs);

export default router;
