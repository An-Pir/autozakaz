import { useEffect, useState } from 'react';
import api from '../api/axios';

export default function AdminPage() {
  const [orders, setOrders] = useState([]);
  const [statusFilter, setStatusFilter] = useState('');
  const [classFilter, setClassFilter] = useState('');
  const [dateFilter, setDateFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [updatingId, setUpdatingId] = useState('');

 useEffect(() => {
    let cancelled = false;

    const params = new URLSearchParams();
    if (statusFilter) params.set('status', statusFilter);
    if (classFilter) params.set('carClass', classFilter);
    if (dateFilter.trim()) params.set('date', dateFilter.trim());

    const query = params.toString();
    const url = query ? `/api/orders?${query}` : '/api/orders';

    api
      .get(url)
      .then((res) => {
        if (cancelled) return;
        const list = Array.isArray(res.data) ? res.data : res.data?.orders || [];
        setError('');
        setOrders(list);
      })
      .catch((err) => {
        if (cancelled) return;
        setError(err.response?.data?.message || 'Не удалось загрузить заявки');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [statusFilter, classFilter, dateFilter]);

  const handleStatusChange = async (orderId, status) => {
    setUpdatingId(orderId);
    setError('');

    try {
      const res = await api.patch(`/api/orders/${orderId}/status`, { status });
      const updatedOrder = res.data?.order || res.data;

      setOrders((prev) =>
        prev.map((item) => {
          if (item._id !== orderId) return item;
          return {
            ...item,
            ...updatedOrder,
            user: typeof updatedOrder?.user === 'object' && updatedOrder.user !== null ? updatedOrder.user : item.user,
            car: typeof updatedOrder?.car === 'object' && updatedOrder.car !== null ? updatedOrder.car : item.car,
          };
        })
      );
    } catch (err) {
      setError(err.response?.data?.message || 'Не удалось изменить статус заявки');
    } finally {
      setUpdatingId('');
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <h1 className="text-base font-semibold text-gray-900 mb-4">Панель администратора</h1>

      <div className="bg-white border border-gray-200 rounded-lg p-4 mb-6 grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div>
          <label className="block text-sm text-gray-600 mb-1">Статус</label>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-full bg-white border border-gray-300 rounded-md px-3 py-2 text-sm text-gray-900 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-gray-300"
          >
            <option value="">Все статусы</option>
            <option value="Новая">Новая</option>
            <option value="Машина назначена">Машина назначена</option>
            <option value="Завершено">Завершено</option>
          </select>
        </div>

        <div>
          <label className="block text-sm text-gray-600 mb-1">Класс машины</label>
          <select
            value={classFilter}
            onChange={(e) => setClassFilter(e.target.value)}
            className="w-full bg-white border border-gray-300 rounded-md px-3 py-2 text-sm text-gray-900 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-gray-300"
          >
            <option value="">Все классы</option>
            <option value="эконом">эконом</option>
            <option value="комфорт">комфорт</option>
            <option value="бизнес">бизнес</option>
          </select>
        </div>

        <div>
          <label className="block text-sm text-gray-600 mb-1">Дата / время</label>
          <input
            type="text"
            value={dateFilter}
            onChange={(e) => setDateFilter(e.target.value)}
            placeholder="Поиск по дате"
            className="w-full bg-white border border-gray-300 rounded-md px-3 py-2 text-sm text-gray-900 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-gray-300"
          />
        </div>
      </div>

      {error && (
        <div className="bg-white border border-red-300 text-red-600 rounded-lg p-3 mb-4 text-sm animate-fade-in">
          {error}
        </div>
      )}

      {loading && <p className="text-sm text-gray-600">Загрузка заявок...</p>}

      {!loading && !error && orders.length === 0 && (
        <div className="bg-white border border-gray-200 rounded-lg p-6 text-sm text-gray-600">
          Заявки не найдены.
        </div>
      )}

      <div className="space-y-4">
        {orders.map((order) => (
          <div
            key={order._id}
            className="bg-white border border-gray-200 rounded-lg p-4 shadow-sm animate-fade-in flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
          >
            <div className="space-y-1 text-sm text-gray-600">
              <p className="text-base font-medium text-gray-900">
                {order.car?.name || 'Автомобиль'} —{' '}
                <span key={`${order._id}-${order.status}`} className="text-blue-600 transition-colors">{order.status}</span>
              </p>
              <p>
                Клиент: {order.user?.fullName || '—'} ({order.user?.login || '—'},{' '}
                {order.user?.phone || '—'})
              </p>
              <p>
                Класс: {order.car?.carClass || '—'} • Кузов: {order.car?.bodyType || '—'}
              </p>
              <p>Начало аренды: {order.startDateTime}</p>
              <p>
                Получение: {order.pickupMethod} • Оплата: {order.paymentMethod}
              </p>
            </div>

            <div className="sm:w-52">
              <label className="block text-sm text-gray-600 mb-1">Изменить статус</label>
              <select
                value={order.status}
                disabled={updatingId === order._id}
                onChange={(e) => handleStatusChange(order._id, e.target.value)}
                className="w-full bg-white border border-gray-300 rounded-md px-3 py-2 text-sm text-gray-900 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-gray-300 disabled:opacity-50"
              >
                <option value="Новая">Новая</option>
                <option value="Машина назначена">Машина назначена</option>
                <option value="Завершено">Завершено</option>
              </select>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}