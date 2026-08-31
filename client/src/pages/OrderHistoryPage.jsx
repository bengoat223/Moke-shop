import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { formatPrice } from '../utils/formatPrice';

const handleCancelOrder = async (orderId, setOrders, token) => {
  try {
    const res = await fetch(`/api/orders/${orderId}/cancel`, {
      method: 'PATCH',
      headers: { Authorization: `Bearer ${token}` },
    });
    const data = await res.json();
    if (res.ok) {
      setOrders(prev => prev.map(o => o._id === orderId ? data.order : o));
    } else {
      alert(data.error || 'Failed to cancel order');
    }
  } catch (err) {
    alert('Failed to cancel order');
  }
};

const statusColor = (status) => {
  switch (status) {
    case 'completed': return 'bg-sativa/10 text-sativa';
    case 'confirmed': return 'bg-primary/10 text-primary';
    case 'cancelled': return 'bg-warning/10 text-warning';
    default: return 'bg-gray-100 text-gray-600';
  }
};

const statusLabel = (status) => {
  return status.charAt(0).toUpperCase() + status.slice(1);
};

export default function OrderHistoryPage() {
  const { user } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const token = localStorage.getItem('token');
        const res = await fetch('/api/orders/mine', {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!res.ok) {
          const data = await res.json();
          setError(data.error || 'Failed to load orders');
          return;
        }
        const data = await res.json();
        setOrders(data.orders || []);
      } catch {
        setError('Failed to load orders');
      } finally {
        setLoading(false);
      }
    };
    fetchOrders();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="mx-auto max-w-lg py-20 text-center">
        <h2 className="text-xl font-semibold text-text">Error</h2>
        <p className="mt-2 text-gray-600">{error}</p>
        <Link to="/" className="mt-4 inline-block text-primary underline">
          Back to Shop
        </Link>
      </div>
    );
  }

  if (orders.length === 0) {
    return (
      <div className="mx-auto max-w-lg py-20 text-center">
        <h2 className="text-xl font-semibold text-text">No orders yet</h2>
        <p className="mt-2 text-gray-600">When you place an order, it will appear here.</p>
        <Link to="/" className="mt-4 inline-block text-primary underline">
          Start Shopping
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl py-8">
      <h1 className="mb-6 text-2xl font-bold text-text">My Orders</h1>

      <div className="space-y-4">
        {orders.map((order) => (
          <div key={order._id} className="rounded-lg border border-gray-100 bg-white p-5">
            <div className="mb-3 flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="font-mono font-bold text-primary">{order.orderNumber}</p>
                <p className="text-xs text-gray-600">
                  {new Date(order.createdAt).toLocaleString()}
                </p>
              </div>
              <span className={'rounded-full px-3 py-1 text-xs font-semibold'}>
                {statusLabel(order.status)}
              </span>
            </div>

            <div className="space-y-2 text-sm">
              <div className="flex flex-wrap gap-x-6 gap-y-1">
                <p className="text-gray-600">
                  <span className="font-medium text-text">Items:</span>{' '}
                  {order.items.map((item) =>
                    `${item.name} x${item.quantity}${item.type === 'Flower' && item.weight ? ` (${item.weight}g)` : ''}`
                  ).join(', ')}
                </p>
              </div>

              <div className="flex flex-wrap gap-x-6 gap-y-1 text-gray-600">
                <p>
                  <span className="font-medium text-text">Payment:</span>{' '}
                  {order.paymentMethod === 'kbzpay' ? 'KBZ Pay' : 'Cash'}
                </p>
                <p>
                  <span className="font-medium text-text">Fulfillment:</span>{' '}
                  {order.fulfillment === 'pickup' ? `Pickup - ${order.timeSlot}` : `Delivery - ${order.address}`}
                </p>
              </div>

              <div className="border-t border-gray-100 pt-2">
                <div className="flex justify-between">
                  <span className="text-gray-600">Total</span>
                  <span className="font-bold text-text">{formatPrice(order.total)}</span>
                </div>
                {order.status === 'pending' && (
                  <button
                    onClick={() => handleCancelOrder(order._id, setOrders, localStorage.getItem('token'))}
                    className="mt-2 bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700"
                  >
                    Cancel Order
                  </button>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
