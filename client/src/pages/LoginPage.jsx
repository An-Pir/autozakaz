import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api, { getErrorMessage } from '../api/axios';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
  const [login, setLogin] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const { loginUser } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!login.trim() || !password) {
      setError('Введите логин и пароль');
      return;
    }

    setError('');
    setSubmitting(true);
    try {
      const res = await api.post('/api/auth/login', {
        login: login.trim(),
        password,
      });
      loginUser(res.data.token, res.data.user);
      navigate(res.data.user.role === 'admin' ? '/admin' : '/orders');
    } catch (err) {
      setError(getErrorMessage(err, 'Ошибка входа'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 py-8">
      <div className="bg-white border border-gray-200 rounded-lg p-6 shadow-sm">
        <h1 className="text-base font-semibold text-gray-900 mb-4">Авторизация</h1>

        {error && <p className="text-sm text-blue-600 mb-4">{error}</p>}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm text-gray-600 mb-1">Логин</label>
            <input
              type="text"
              value={login}
              onChange={(e) => setLogin(e.target.value)}
              className="w-full bg-white border border-gray-300 rounded-md px-3 py-2 text-sm text-gray-900 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-gray-300"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-600 mb-1">Пароль</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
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
            <span>{submitting ? 'Вход...' : 'Войти'}</span>
          </button>
        </form>

        <div className="mt-4 pt-4 border-t border-gray-200 text-sm">
          <Link to="/register" className="text-blue-600 hover:underline">
            Ещё не зарегистрированы? Регистрация
          </Link>
        </div>
      </div>
    </div>
  );
}