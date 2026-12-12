import { useState } from 'react';
import api, { getErrorMessage } from '../api/axios';

export default function ReviewForm({ orderId, onCreated }) {
  const [rating, setRating] = useState('5');
  const [comment, setComment] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!comment.trim()) {
      setError('Напишите отзыв о машине и обслуживании');
      return;
    }

    setSubmitting(true);
    try {
      const res = await api.post('/api/reviews', {
        orderId,
        rating: Number(rating),
        comment: comment.trim(),
      });
      setComment('');
      onCreated(res.data);
    } catch (err) {
      setError(getErrorMessage(err, 'Ошибка при отправке отзыва'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="mt-4 pt-4 border-t border-gray-200 space-y-3">
      <div className="text-sm font-medium text-gray-900">Оставить отзыв</div>

      {error && <p className="text-sm text-blue-600 animate-fade-in">{error}</p>}

      <div>
        <label className="block text-sm text-gray-600 mb-1">Оценка</label>
        <select
          value={rating}
          onChange={(e) => setRating(e.target.value)}
          className="w-full bg-white border border-gray-300 rounded-md px-3 py-2 text-sm text-gray-900 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition"
        >
          <option value="5">5 — Отлично</option>
          <option value="4">4 — Хорошо</option>
          <option value="3">3 — Удовлетворительно</option>
          <option value="2">2 — Плохо</option>
          <option value="1">1 — Очень плохо</option>
        </select>
      </div>

      <div>
        <label className="block text-sm text-gray-600 mb-1">Комментарий</label>
        <textarea
          rows="2"
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          placeholder="Оцените состояние автомобиля и работу сервиса"
          className="w-full bg-white border border-gray-300 rounded-md px-3 py-2 text-sm text-gray-900 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition"
        />
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="inline-flex items-center justify-center gap-2 bg-white border border-blue-500 text-blue-600 hover:bg-gray-50 active:scale-[0.98] px-4 py-2 rounded-md text-sm font-medium transition disabled:opacity-50 cursor-pointer"
      >
        {submitting && (
          <span className="w-4 h-4 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
        )}
        <span>{submitting ? 'Отправка...' : 'Отправить отзыв'}</span>
      </button>
    </form>
  );
}