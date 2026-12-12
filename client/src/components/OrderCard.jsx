import { useState } from 'react';
import ReviewForm from './ReviewForm';

const extensions = ['jpg', 'jpeg', 'png', 'webp'];

function CarImage({ imageNum, carName }) {
  const [extIndex, setExtIndex] = useState(0);
  const [imgHidden, setImgHidden] = useState(!imageNum);

  if (!imageNum || imgHidden) return null;

  const imgSrc = `/cars/${imageNum}.${extensions[extIndex]}`;

  const handleImgError = () => {
    if (extIndex + 1 < extensions.length) {
      setExtIndex((prev) => prev + 1);
    } else {
      setImgHidden(true);
    }
  };

  return (
    <div className="mt-3">
      <img
        src={imgSrc}
        alt={carName}
        onError={handleImgError}
        className="w-48 h-32 object-contain rounded-md bg-gray-50 border border-gray-200 p-1"
      />
    </div>
  );
}

export default function OrderCard({ order, onReviewAdded }) {
  const carName = order.car?.name || 'Автомобиль';
  const carClass = order.car?.carClass || '';
  const bodyType = order.car?.bodyType || '';
  const imageNum = order.car?.image || '';

  return (
    <div className="bg-white border border-gray-200 rounded-lg p-4 shadow-sm animate-fade-in">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h3 className="text-base font-medium text-gray-900">{carName}</h3>
          <p className="text-sm text-gray-600">
            {carClass}
            {carClass && bodyType ? ' • ' : ''}
            {bodyType}
          </p>
        </div>

        <span
          key={`${order._id}-${order.status}`}
          className="text-sm font-medium text-blue-600 animate-status-change"
        >
          {order.status}
        </span>
      </div>

      <CarImage key={imageNum || 'empty'} imageNum={imageNum} carName={carName} />

      <div className="mt-3 space-y-1 text-sm text-gray-600">
        <p>Начало аренды: {order.startDateTime}</p>
        <p>Способ получения: {order.pickupMethod}</p>
        <p>Способ оплаты: {order.paymentMethod}</p>
      </div>

      {order.review && (
        <div className="mt-4 pt-3 border-t border-gray-200 text-sm text-gray-600 animate-fade-in">
          <p className="font-medium text-gray-900">Ваш отзыв: {order.review.rating}/5</p>
          <p className="mt-1">{order.review.comment}</p>
        </div>
      )}

      {order.status === 'Завершено' && !order.review && (
        <div className="animate-fade-in">
          <ReviewForm
            orderId={order._id}
            onCreated={(review) => onReviewAdded(order._id, review)}
          />
        </div>
      )}
    </div>
  );
}