import { Router } from 'express';
import {
  createOrder,
  getMyOrders,
  getAllOrders,
  updateOrderStatus,
} from '../controllers/orderController.js';
import { auth, adminOnly } from '../middlewares/auth.js';

const router = Router();

router.post('/', auth, createOrder);
router.get('/my', auth, getMyOrders);
router.get('/', auth, adminOnly, getAllOrders);
router.patch('/:id/status', auth, adminOnly, updateOrderStatus);

export default router;