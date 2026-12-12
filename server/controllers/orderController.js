import Order from '../models/Order.js';
import Car from '../models/Car.js';
import Review from '../models/Review.js';

export const createOrder = async (req, res) => {
  const { carId, startDateTime, pickupMethod, paymentMethod } = req.body;

  if (!carId || !startDateTime || !pickupMethod || !paymentMethod) {
    res.status(400);
    throw new Error('Заполните все поля заявки');
  }

  const car = await Car.findById(carId);
  if (!car) {
    res.status(404);
    throw new Error('Автомобиль не найден');
  }

  const order = await Order.create({
    user: req.user.id,
    car: car._id,
    startDateTime,
    pickupMethod,
    paymentMethod,
    status: 'Новая',
  });

  car.status = 'занят';
  await car.save();

  const populated = await order.populate('car');
  res.status(201).json(populated);
};

export const getMyOrders = async (req, res) => {
  const orders = await Order.find({ user: req.user.id })
    .populate('car')
    .sort({ createdAt: -1 });

  const orderIds = orders.map((o) => o._id);
  const reviews = await Review.find({ order: { $in: orderIds } });
  const reviewMap = new Map(reviews.map((r) => [String(r.order), r]));

  const result = orders.map((o) => ({
    ...o.toObject(),
    review: reviewMap.get(String(o._id)) || null,
  }));

  res.json(result);
};

export const getAllOrders = async (req, res) => {
  const filter = {};
  if (req.query.status) filter.status = req.query.status;
  if (req.query.date) filter.startDateTime = { $regex: req.query.date, $options: 'i' };

  let orders = await Order.find(filter)
    .populate('user', 'login fullName phone email')
    .populate('car')
    .sort({ createdAt: -1 });

  if (req.query.carClass) {
    orders = orders.filter((o) => o.car && o.car.carClass === req.query.carClass);
  }

  res.json(orders);
};

export const updateOrderStatus = async (req, res) => {
  const { status } = req.body;
  const allowed = ['Новая', 'Машина назначена', 'Завершено'];

  if (!allowed.includes(status)) {
    res.status(400);
    throw new Error('Недопустимый статус заявки');
  }

  const order = await Order.findById(req.params.id).populate('car');
  if (!order) {
    res.status(404);
    throw new Error('Заявка не найдена');
  }

  order.status = status;
  await order.save();

  if (status === 'Завершено' && order.car) {
    await Car.findByIdAndUpdate(order.car._id, { status: 'свободен' });
  }

  const updated = await Order.findById(order._id)
    .populate('user', 'login fullName phone email')
    .populate('car');

  res.json(updated);
};