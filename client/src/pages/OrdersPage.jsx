import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api, { getErrorMessage } from '../api/axios';
import OrderCard from '../components/OrderCard';

export default function OrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    api
      .get('/api/orders/my')
      .then((res) => {
        if (!active) return;
        setError('');
        setOrders(Array.isArray(res.data) ? res.data : []);
      })
      .catch((err) => {
        if (!active) return;
        setError(getErrorMessage(err, 'Не удалось загрузить заявки'));
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const handleReviewAdded = (orderId, review) => {
    setOrders((prev) =>
      prev.map((item) => (item._id === orderId ? { ...item, review } : item))
    );
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between gap-3 mb-4">
        <h1 className="text-base font-semibold text-gray-900">Личный кабинет и заявки</h1>
        <Link
          to="/create-order"
          className="bg-white border border-blue-500 text-blue-600 hover:bg-gray-50 px-3 py-1.5 rounded-md text-sm"
        >
          Создать заявку
        </Link>
      </div>

      {loading && <p className="text-sm text-gray-600">Загрузка заявок...</p>}

      {!loading && error && (
        <div className="bg-white border border-gray-200 rounded-lg p-6 text-sm text-blue-600">
          {error}
        </div>
      )}

      {!loading && !error && orders.length === 0 && (
        <div className="bg-white border border-gray-200 rounded-lg p-6 text-sm text-gray-600">
          У вас пока нет заявок.
        </div>
      )}

      {!loading && !error && orders.length > 0 && (
        <div className="space-y-4">
          {orders.map((order) => (
            <OrderCard
              key={order._id}
              order={order}
              onReviewAdded={handleReviewAdded}
            />
          ))}
        </div>
      )}
    </div>
  );
}