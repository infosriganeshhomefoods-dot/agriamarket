import { Router } from 'express';
import multer from 'multer';
import { authenticate, allow } from '../middleware/auth.js';
import { importPriceCsv } from '../controllers/adminDataController.js';

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024, files: 1 }
});

const router = Router();
router.post('/import', authenticate, allow('admin'), upload.single('file'), importPriceCsv);

export default router;
