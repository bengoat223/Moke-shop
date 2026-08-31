import { useCart } from '../context/CartContext';
import { formatPrice } from '../utils/formatPrice';

export default function CartItem({ item }) {
  const { updateQuantity, removeItem, getItemPrice } = useCart();
  const price = getItemPrice(item);

  return (
    <div className="flex items-center gap-4 rounded-lg border border-gray-100 bg-white p-4">
      <div className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-lg bg-accent-light/50 text-2xl">
        🌿
      </div>

      <div className="min-w-0 flex-1">
        <h4 className="truncate font-semibold text-gray-800">{item.name}</h4>
        <p className="text-sm text-gray-600">
          {item.type === 'Flower' ? `${item.weight}g` : item.type} &middot;{' '}
          {item.strain}
        </p>
      </div>

      <div className="flex items-center gap-2">
        <button
          onClick={() => updateQuantity(item.key, item.quantity - 1)}
          className="flex h-7 w-7 items-center justify-center rounded-md border border-gray-200 text-gray-500 transition hover:bg-gray-100"
        >
          -
        </button>
        <span className="w-6 text-center text-sm font-medium">{item.quantity}</span>
        <button
          onClick={() => updateQuantity(item.key, item.quantity + 1)}
          className="flex h-7 w-7 items-center justify-center rounded-md border border-gray-200 text-gray-500 transition:hover:bg-gray-100"
        >
          +
        </button>
      </div>

      <div className="text-left">
        <button
          onClick={() => removeItem(item.key)}
          className="text-xs text-warning transition hover:underline"
        >
          Remove
        </button>
        <p className="font-semibold text-gray-800">{formatPrice(price)}</p>
      </div>
    </div>
  );
}
