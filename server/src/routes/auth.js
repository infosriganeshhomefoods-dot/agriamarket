import { Router } from 'express';
import { authenticate } from '../middleware/auth.js';
import { register, login, getMe, updateMe, deleteMe } from '../controllers/authController.js';

const router = Router();

router.post('/register', register);
router.post('/login', login);
router.get('/me', authenticate, getMe);
router.patch('/me', authenticate, updateMe);
router.delete('/me', authenticate, deleteMe);

export default router;
