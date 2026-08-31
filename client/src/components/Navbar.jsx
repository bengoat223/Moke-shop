import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { items } = useCart();
  const { user, logout, isAdmin } = useAuth();
  const itemCount = items.reduce((sum, i) => sum + i.quantity, 0);

  return (
<nav className="sticky top-0 z-40 border-b border-gray-100 bg-white">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3">
        <Link to="/" className="flex items-center gap-2">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-lg">
            🌿
          </span>
          <span className="text-xl font-bold text-text">W-Shop</span>
        </Link>

        <div className="flex items-center gap-6">
          {isAdmin ? (
            <Link
              to="/admin"
              className="text-sm font-medium text-text transition hover:text-primary"
            >
              Admin
            </Link>
          ) : (
            <>
              <Link
                to="/"
                className="text-sm font-medium text-text-muted transition hover:text-primary"
              >
                Shop
              </Link>
              <Link
                to="/orders"
                className="text-sm font-medium text-text-muted transition hover:text-primary"
              >
                My Orders
              </Link>
              <Link
                to="/cart"
                className="relative flex items-center gap-1 text-sm font-medium text-text-muted transition hover:text-primary"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 100 4 2 2 0 000-4z" />
                </svg>
                Cart
                {itemCount > 0 && (
                  <span className="absolute -right-3 -top-2 flex h-5 w-5 items-center justify-center rounded-full bg-warning text-[10px] font-bold text-white">
                    {itemCount}
                  </span>
                )}
              </Link>
            </>
          )}

          {user ? (
            <div className="flex items-center gap-3">
              <span className="text-sm text-text-muted">{user.name}</span>
              <button
                onClick={logout}
                className="text-sm font-medium text-warning transition:hover:text-warning/80"
              >
                Logout
              </button>
            </div>
          ) : (
            <Link
              to="/login"
              className="rounded-lg bg-primary px-4 py-1.5 text-sm font-semibold text-white transition hover:bg-primary-dark"
            >
              Login
            </Link>
          )}
        </div>
      </div>
    </nav>
  );
}