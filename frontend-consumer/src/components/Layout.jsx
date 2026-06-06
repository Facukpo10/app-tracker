import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Layout({ children, cartCount, onCartClick }) {
  const { cliente, logout } = useAuth();
  const location = useLocation();

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow-sm border-b sticky top-0 z-30">
        <div className="max-w-5xl mx-auto px-4 h-14 flex items-center justify-between">
          <div className="flex items-center gap-6">
            <h1 className="font-bold text-lg text-gray-800">Delivery App</h1>
            <nav className="flex gap-4">
              <Link
                to="/"
                className={`text-sm ${
                  location.pathname === '/'
                    ? 'text-blue-600 font-medium'
                    : 'text-gray-600 hover:text-gray-800'
                }`}
              >
                Productos
              </Link>
              <Link
                to="/mis-pedidos"
                className={`text-sm ${
                  location.pathname === '/mis-pedidos'
                    ? 'text-blue-600 font-medium'
                    : 'text-gray-600 hover:text-gray-800'
                }`}
              >
                Mis Pedidos
              </Link>
            </nav>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-sm text-gray-500">{cliente?.nombre}</span>
            <button
              onClick={onCartClick}
              className="relative p-2 hover:bg-gray-100 rounded-lg"
            >
              🛒
              {cartCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs w-5 h-5 rounded-full flex items-center justify-center">
                  {cartCount}
                </span>
              )}
            </button>
            <button
              onClick={logout}
              className="text-sm text-red-600 hover:text-red-800"
            >
              Salir
            </button>
          </div>
        </div>
      </header>
      <main className="max-w-5xl mx-auto px-4 py-6">{children}</main>
    </div>
  );
}
