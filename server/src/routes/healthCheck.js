import { Router } from 'express';
import multer from 'multer';
import { authenticate, allow } from '../middleware/auth.js';
import { checkLeaf, getHealthHistory } from '../controllers/healthCheckController.js';

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024, files: 1 },
  fileFilter: (req, file, cb) => {
    const allowed = ['image/jpeg', 'image/png'].includes(file.mimetype);
    cb(null, allowed);
  }
});

const router = Router();

router.post(
  '/leaf',
  authenticate,
  allow('farmer'),
  (req, res, next) => {
    upload.single('file')(req, res, (err) => {
      if (err && err.code === 'LIMIT_FILE_SIZE') {
        return res.status(413).json({ message: 'File too large (max 5 MB)' });
      }
      if (err) {
        return res.status(400).json({ message: 'Invalid upload' });
      }
      return next();
    });
  },
  checkLeaf
);

router.get('/history', authenticate, allow('farmer'), getHealthHistory);

export default router;
