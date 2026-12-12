import Review from '../models/Review.js';
import Order from '../models/Order.js';

export const createReview = async (req, res) => {
  const { orderId, rating, comment } = req.body;

  if (!orderId || !rating || !comment) {
    res.status(400);
    throw new Error('Укажите оценку и текст отзыва');
  }

  const order = await Order.findById(orderId);
  if (!order) {
    res.status(404);
    throw new Error('Заявка не найдена');
  }

  if (String(order.user) !== String(req.user.id)) {
    res.status(403);
    throw new Error('Нет доступа к этой заявке');
  }

  if (order.status !== 'Завершено') {
    res.status(400);
    throw new Error('Отзыв можно оставить только после завершения аренды');
  }

  const existing = await Review.findOne({ order: order._id });
  if (existing) {
    res.status(400);
    throw new Error('Отзыв по этой заявке уже оставлен');
  }

  const review = await Review.create({
    order: order._id,
    user: req.user.id,
    rating: Number(rating),
    comment,
  });

  res.status(201).json(review);
};