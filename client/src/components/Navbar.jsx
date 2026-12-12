import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logoutUser } = useAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation();

  const handleLogout = () => {
    logoutUser();
    navigate('/login');
  };

  const getLinkClass = (path) =>
    pathname === path
      ? 'text-blue-600 font-medium'
      : 'text-gray-600 hover:text-blue-600 transition-colors';

  return (
    <header className="bg-white border-b border-gray-200">
      <div className="max-w-5xl mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-3">
        <Link to="/" className="text-base font-semibold text-gray-900">
          АвтоЗаказ
        </Link>

        <nav className="flex flex-wrap items-center gap-4 text-sm">
          {!user && (
            <>
              <Link to="/login" className={getLinkClass('/login')}>
                Вход
              </Link>
              <Link to="/register" className={getLinkClass('/register')}>
                Регистрация
              </Link>
            </>
          )}

          {user && user.role !== 'admin' && (
            <>
              <Link to="/orders" className={getLinkClass('/orders')}>
                Мои заявки
              </Link>
              <Link to="/create-order" className={getLinkClass('/create-order')}>
                Новая заявка
              </Link>
            </>
          )}

          {user && user.role === 'admin' && (
            <Link to="/admin" className={getLinkClass('/admin')}>
              Панель администратора
            </Link>
          )}

          {user && (
            <button
              type="button"
              onClick={handleLogout}
              className="bg-white border border-gray-300 text-gray-900 hover:bg-gray-50 px-3 py-1.5 rounded-md text-sm transition-colors"
            >
              Выйти
            </button>
          )}
        </nav>
      </div>
    </header>
  );
}
