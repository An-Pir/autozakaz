import { Router } from 'express';
import { getCars } from '../controllers/carController.js';

const router = Router();

router.get('/', getCars);

export default router;