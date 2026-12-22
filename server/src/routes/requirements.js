import { Router } from 'express';
import { authenticate, allow } from '../middleware/auth.js';
import { createRequirement, listRequirements } from '../controllers/requirementController.js';

const router = Router();
router.post('/', authenticate, allow('buyer'), createRequirement);
router.get('/', listRequirements);

export default router;
