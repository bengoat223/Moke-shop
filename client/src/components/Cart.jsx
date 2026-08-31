import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import CartItem from './CartItem';
import { formatPrice } from '../utils/formatPrice';

export default function Cart() {
  const { items, subtotal, total, totalGrams, totalMgEdibles, DAILY_GRAM_LIMIT, DAILY_MG_EDIBLE_LIMIT } = useCart();

  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <span className="mb-4 text-6xl opacity-40">🛒</span>
        <h2 className="text-xl font-semibold text-gray-800">Your cart is empty</h2>
        <p className="mt-1 text-gray-600">Add some products to get started</p>
        <Link
          to="/"
          className="mt-6 rounded-lg bg-primary px-6 py-2.5 font-semibold text-white transition hover:bg-primary-dark"
        >
          Browse Products
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl py-8">
      <h1 className="mb-2 text-2xl font-bold text-gray-800">Shopping Cart</h1>
      <p className="mb-6 text-sm text-gray-600">
        This is a simulated purchase. No real transaction will occur.
      </p>

      <div className="mb-4 rounded-lg border border-primary/20 bg-primary/5 p-3 text-sm text-primary-dark">
        <strong>Daily Purchase Limits:</strong>{' '}
        Flower: {totalGrams.toFixed(1)}g / {DAILY_GRAM_LIMIT}g{' | '}
        Edibles: {totalMgEdibles.toFixed(0)}mg / {DAILY_MG_EDIBLE_LIMIT}mg THC
      </div>

      <div className="space-y-3">
        {items.map((item) => (
          <CartItem key={item.key} item={item} />
        ))}
      </div>

      <div className="mt-6 rounded-lg border border-gray-100 bg-white p-5">
        <div className="space-y-2 text-sm">
          <div className="flex justify-between text-gray-600">
            <span>Subtotal</span>
            <span>{formatPrice(subtotal)}</span>
          </div>
          <div className="border-t border-gray-100 pt-2 text-lg font-bold text-text">
            <span>Total</span>
            <span>{formatPrice(total)}</span>
          </div>
        </div>

        <Link
          to="/checkout"
          className="mt-4 block w-full rounded-lg bg-primary py-3 text-center font-semibold text-white transition hover:bg-primary-dark"
        >
          Proceed to Checkout
        </Link>
      </div>
    </div>
  );
}
