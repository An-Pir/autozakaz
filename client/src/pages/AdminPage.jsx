import { useEffect, useState } from 'react';
import api from '../api/axios';

export default function AdminPage() {
  const [orders, setOrders] = useState([]);
  const [statusFilter, setStatusFilter] = useState('');
  const [classFilter, setClassFilter] = useState('');
  const [dateFilter, setDateFilter] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const params = new URLSearchParams();
    if (statusFilter) params.set('status', statusFilter);
    if (classFilter) params.set('carClass', classFilter);
    if (dateFilter.trim()) params.set('date', dateFilter.trim());

    setLoading(true);
    api
      .get(`/api/orders?${params.toString()}`)
      .then((res) => setOrders(res.data))
      .finally(() => setLoading(false));
  }, [statusFilter, classFilter, dateFilter]);

  const handleStatusChange = async (orderId, status) => {
    const res = await api.patch(`/api/orders/${orderId}/status`, { status });
    setOrders((prev) => prev.map((item) => (item._id === orderId ? res.data : item)));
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

      {loading && <p className="text-sm text-gray-600">Загрузка заявок...</p>}

      {!loading && orders.length === 0 && (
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
                <span className="text-blue-600 transition-colors">{order.status}</span>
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
                onChange={(e) => handleStatusChange(order._id, e.target.value)}
                className="w-full bg-white border border-gray-300 rounded-md px-3 py-2 text-sm text-gray-900 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-gray-300"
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