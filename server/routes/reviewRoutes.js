import { Router } from 'express';
import { createReview } from '../controllers/reviewController.js';
import { auth } from '../middlewares/auth.js';

const router = Router();

router.post('/', auth, createReview);

export default router;