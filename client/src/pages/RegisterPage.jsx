import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api, { getErrorMessage } from '../api/axios';
import { useAuth } from '../context/AuthContext';

export default function RegisterPage() {
  const [form, setForm] = useState({
    login: '',
    password: '',
    fullName: '',
    phone: '',
    email: '',
  });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const { loginUser } = useAuth();
  const navigate = useNavigate();

  const validate = () => {
    if (
      !form.login.trim() ||
      !form.password ||
      !form.fullName.trim() ||
      !form.phone.trim() ||
      !form.email.trim()
    ) {
      return 'Заполните все обязательные поля';
    }
    if (!/^[A-Za-z0-9]{6,}$/.test(form.login.trim())) {
      return 'Логин: латиница и цифры, не менее 6 символов';
    }
    if (form.password.length < 8) {
      return 'Пароль должен быть не менее 8 символов';
    }
    if (!/^[А-Яа-яЁё\s]+$/.test(form.fullName.trim())) {
      return 'ФИО: только кириллица и пробелы';
    }
    if (!/^8\(\d{3}\)\d{3}-\d{2}-\d{2}$/.test(form.phone.trim())) {
      return 'Телефон должен быть в формате 8(XXX)XXX-XX-XX';
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      return 'Введите корректный email';
    }
    return '';
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationError = validate();
    if (validationError) {
      setError(validationError);
      return;
    }

    setError('');
    setSubmitting(true);
    try {
      const res = await api.post('/api/auth/register', {
        login: form.login.trim(),
        password: form.password,
        fullName: form.fullName.trim(),
        phone: form.phone.trim(),
        email: form.email.trim(),
      });
      loginUser(res.data.token, res.data.user);
      navigate('/orders');
    } catch (err) {
      setError(getErrorMessage(err, 'Ошибка регистрации'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 py-8">
      <div className="bg-white border border-gray-200 rounded-lg p-6 shadow-sm">
        <h1 className="text-base font-semibold text-gray-900 mb-4">Регистрация</h1>

        {error && <p className="text-sm text-blue-600 mb-4">{error}</p>}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm text-gray-600 mb-1">Логин</label>
            <input
              type="text"
              value={form.login}
              onChange={(e) => setForm({ ...form, login: e.target.value })}
              placeholder="Например, user2027"
              className="w-full bg-white border border-gray-300 rounded-md px-3 py-2 text-sm text-gray-900 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-gray-300"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-600 mb-1">Пароль</label>
            <input
              type="password"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              placeholder="Минимум 8 символов"
              className="w-full bg-white border border-gray-300 rounded-md px-3 py-2 text-sm text-gray-900 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-gray-300"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-600 mb-1">ФИО</label>
            <input
              type="text"
              value={form.fullName}
              onChange={(e) => setForm({ ...form, fullName: e.target.value })}
              placeholder="Иванов Иван Иванович"
              className="w-full bg-white border border-gray-300 rounded-md px-3 py-2 text-sm text-gray-900 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-gray-300"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-600 mb-1">Телефон</label>
            <input
              type="text"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              placeholder="8(999)123-45-67"
              className="w-full bg-white border border-gray-300 rounded-md px-3 py-2 text-sm text-gray-900 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-gray-300"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-600 mb-1">Электронная почта</label>
            <input
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              placeholder="user@example.com"
              className="w-full bg-white border border-gray-300 rounded-md px-3 py-2 text-sm text-gray-900 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-gray-300"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full inline-flex items-center justify-center gap-2 bg-white border border-blue-500 text-blue-600 hover:bg-gray-50 active:scale-[0.98] py-2 px-4 rounded-md text-sm font-medium transition disabled:opacity-50 cursor-pointer"
          >
            {submitting && (
              <span className="w-4 h-4 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
            )}
            <span>{submitting ? 'Создание...' : 'Зарегистрироваться'}</span>
          </button>
        </form>

        <div className="mt-4 pt-4 border-t border-gray-200 text-sm">
          <Link to="/login" className="text-blue-600 hover:underline">
            Уже есть аккаунт? Авторизация
          </Link>
        </div>
      </div>
    </div>
  );
}