import mongoose from 'mongoose';

const orderSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    car: { type: mongoose.Schema.Types.ObjectId, ref: 'Car', required: true },
    startDateTime: { type: String, required: true, trim: true },
    pickupMethod: {
      type: String,
      enum: ['самовывоз', 'доставка по адресу'],
      required: true,
    },
    paymentMethod: {
      type: String,
      enum: ['при получении', 'переводом по СБП'],
      required: true,
    },
    status: {
      type: String,
      enum: ['Новая', 'Машина назначена', 'Завершено'],
      default: 'Новая',
    },
  },
  { timestamps: true }
);

export default mongoose.model('Order', orderSchema);