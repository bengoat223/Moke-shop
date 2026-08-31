import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useSettings } from '../context/SettingsContext';
import { formatPrice } from '../utils/formatPrice';

const timeSlots = [
  'Today 10:00 AM - 12:00 PM',
  'Today 12:00 PM - 2:00 PM',
  'Today 2:00 PM - 4:00 PM',
  'Today 4:00 PM - 6:00 PM',
  'Tomorrow 10:00 AM - 12:00 PM',
];

export default function Checkout() {
  const { items, subtotal, total, clearCart } = useCart();
  const { user } = useAuth();
  const { settings } = useSettings();
  const [fulfillment, setFulfillment] = useState('');
  const [payment, setPayment] = useState('');
  const [address, setAddress] = useState('');
  const [timeSlot, setTimeSlot] = useState('');
  const [orderPlaced, setOrderPlaced] = useState(false);
  const [orderNumber, setOrderNumber] = useState('');
  const [screenshot, setScreenshot] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [paidAmount, setPaidAmount] = useState(0);

  const canPlaceOrder = fulfillment && payment && items.length > 0
    && (fulfillment !== 'delivery' || address)
    && (payment !== 'kbzpay' || screenshot);

  const handlePlaceOrder = async () => {
    if (!user) return;
    if (payment === 'kbzpay' && !screenshot) return;
    setSubmitting(true);
    try {
      const token = localStorage.getItem('token');
      const formData = new FormData();
      formData.append('items', JSON.stringify(items.map((item) => ({
        productId: item.productId,
        name: item.name,
        type: item.type,
        weight: item.weight,
        quantity: item.quantity,
        price: item.price,
      }))));
      formData.append('subtotal', subtotal);
      formData.append('total', total);
      formData.append('fulfillment', fulfillment);
      formData.append('address', address);
      formData.append('timeSlot', timeSlot);
      formData.append('paymentMethod', payment);
      if (screenshot) {
        formData.append('paymentScreenshot', screenshot);
      }
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formData,
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setOrderNumber(data.order.orderNumber);
      setPaidAmount(total);
      setOrderPlaced(true);
      clearCart();
    } catch (err) {
      console.error('Failed to place order:', err);
    } finally {
      setSubmitting(false);
    }
  };

  const kbzName = settings?.kbzPayName || 'Tun Lin Aung';
  const kbzPhone = settings?.kbzPayPhone || '09969469818';
  const kbzQR = settings?.kbzPayQRCodeUrl || '';

  if (orderPlaced) {
    return (
      <div className="mx-auto max-w-lg py-20 text-center">
        <div className="mb-6 flex justify-center">
          <div className="flex h-20 w-20 items-center justify-center rounded-full bg-sativa/20 text-4xl">
            ✅
          </div>
        </div>
        <h1 className="text-2xl font-bold text-text">Order Placed!</h1>
        <p className="mt-2 text-gray-600">
          Your order number is <span className="font-mono font-bold text-primary">{orderNumber}</span>
        </p>
        <p className="mt-1 text-sm text-gray-600">
          {fulfillment === 'pickup'
            ? 'Your order will be ready for pickup at the scheduled time.'
            : 'Your order will be delivered within 45-60 minutes.'}
        </p>

        {payment === 'kbzpay' && (
          <div className="mt-6 rounded-lg border border-primary/20 bg-primary/5 p-5 text-left">
            <h3 className="mb-3 font-semibold text-text">KBZ Pay Payment Details</h3>
            <div className="space-y-1 text-sm text-gray-600">
              <p><span className="font-medium text-text">Name:</span> {kbzName}</p>
              <p><span className="font-medium text-text">Phone:</span> {kbzPhone}</p>
              <p><span className="font-medium text-text">Amount:</span> {formatPrice(paidAmount)}</p>
            </div>
          </div>
        )}
        <Link
          to="/"
          className="mt-6 inline-block rounded-lg bg-primary px-6 py-2.5 font-semibold text-white transition hover:bg-primary-dark"
        >
          Continue Shopping
        </Link>
        <Link
          to="/orders"
          className="mt-3 inline-block text-sm font-medium text-primary underline transition hover:text-primary-dark"
        >
          View My Orders
        </Link>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-lg py-20 text-center">
        <h2 className="text-xl font-semibold text-text">Your cart is empty</h2>
        <Link to="/" className="mt-4 inline-block text-primary underline">
          Go back to shop
        </Link>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="mx-auto max-w-lg py-20 text-center">
        <h2 className="text-xl font-semibold text-text">Login Required</h2>
        <p className="mt-2 text-gray-600">Please log in to place your order.</p>
        <Link
          to="/login"
          state={{ from: '/checkout' }}
          className="mt-6 inline-block rounded-lg bg-primary px-6 py-2.5 font-semibold text-white transition hover:bg-primary-dark"
        >
          Login to Continue
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl py-8">
      <h1 className="mb-6 text-2xl font-bold text-text">Checkout</h1>

      <div className="space-y-6">
        <section className="rounded-lg border border-gray-100 bg-white p-5">
          <h2 className="mb-3 text-lg font-semibold text-text">Fulfillment Method</h2>
          <p className="mb-3 text-sm text-gray-600">
            Mail shipping is federally illegal — we only offer local options.
          </p>
          <div className="space-y-2">
            <label className="flex cursor-pointer items-center gap-3 rounded-lg border border-gray-200 p-3 transition hover:border-primary has-[:checked]:border-primary has-[:checked]:bg-primary/5">
              <input
                type="radio"
                name="fulfillment"
                value="pickup"
                checked={fulfillment === 'pickup'}
                onChange={(e) => setFulfillment(e.target.value)}
                className="accent-primary"
              />
              <div>
                <p className="font-medium text-text">In-Store Pickup</p>
                <p className="text-xs text-gray-600">Pick up at our dispensary location</p>
              </div>
            </label>
            <label className="flex cursor-pointer items-center gap-3 rounded-lg border border-gray-200 p-3 transition hover:border-primary has-[:checked]:border-primary has-[:checked]:bg-primary/5">
              <input
                type="radio"
                name="fulfillment"
                value="delivery"
                checked={fulfillment === 'delivery'}
                onChange={(e) => setFulfillment(e.target.value)}
                className="accent-primary"
              />
              <div>
                <p className="font-medium text-text">Local Delivery</p>
                <p className="text-xs text-gray-600">Delivered in 45-60 minutes</p>
              </div>
            </label>
          </div>

          {fulfillment === 'pickup' && (
            <div className="mt-4">
              <label className="mb-1 block text-sm font-medium text-text">Select Time Slot</label>
              <select
                value={timeSlot}
                onChange={(e) => setTimeSlot(e.target.value)}
                className="w-full rounded-lg border border-gray-200 p-2.5 text-sm focus:border-primary focus:outline-none"
              >
                <option value="">Choose a time...</option>
                {timeSlots.map((slot) => (
                  <option key={slot} value={slot}>{slot}</option>
                ))}
              </select>
            </div>
          )}

          {fulfillment === 'delivery' && (
            <div className="mt-4">
              <label className="mb-1 block text-sm font-medium text-text">Delivery Address</label>
              <input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="123 Main St, City, State"
                className="w-full rounded-lg border border-gray-200 p-2.5 text-sm focus:border-primary focus:outline-none"
              />
            </div>
          )}
        </section>

        <section className="rounded-lg border border-gray-100 bg-white p-5">
          <h2 className="mb-3 text-lg font-semibold text-text">Payment Method</h2>
          <p className="mb-3 text-sm text-gray-600">
            Select your preferred payment method.
          </p>
          <div className="space-y-2">
            <label className="flex cursor-pointer items-center gap-3 rounded-lg border border-gray-200 p-3 transition hover:border-primary has-[:checked]:border-primary has-[:checked]:bg-primary/5">
              <input
                type="radio"
                name="payment"
                value="kbzpay"
                checked={payment === 'kbzpay'}
                onChange={(e) => setPayment(e.target.value)}
                className="accent-primary"
              />
              <div>
                <p className="font-medium text-text">KBZ Pay</p>
                <p className="text-xs text-gray-600">Pay via KBZ Pay mobile wallet</p>
              </div>
            </label>
            <p className="px-1 text-center text-xs italic text-gray-600">If you have no money, you can just go with "Cash on Pickup"</p>
            <label className="flex cursor-pointer items-center gap-3 rounded-lg border border-gray-200 p-3 transition hover:border-primary has-[:checked]:border-primary has-[:checked]:bg-primary/5">
              <input
                type="radio"
                name="payment"
                value="cash"
                checked={payment === 'cash'}
                onChange={(e) => setPayment(e.target.value)}
                className="accent-primary"
              />
              <div>
                <p className="font-medium text-text">Cash on {fulfillment === 'delivery' ? 'Delivery' : 'Pickup'}</p>
                <p className="text-xs text-gray-600">Pay with cash when you receive your order</p>
              </div>
            </label>
          </div>

          {payment === 'kbzpay' && (
            <div className="mt-4 rounded-lg border border-primary/20 bg-primary/5 p-5">
              <h3 className="mb-3 font-semibold text-text">KBZ Pay Transfer Details</h3>

              <div className="flex flex-col items-center gap-5 sm:flex-row sm:items-start">
                <div className="flex flex-col items-center">
                  <div className="flex h-48 w-48 items-center justify-center rounded-xl border border-gray-200 bg-white p-2">
                    {kbzQR ? (
                      <img
                        src={kbzQR}
                        alt="KBZ Pay QR Code"
                        className="h-full w-full rounded-lg object-contain"
                      />
                    ) : (
                      <div className="flex h-full w-full flex-col items-center justify-center rounded-lg bg-gray-50 text-center">
                        <svg xmlns="http://www.w3.org/2000/svg" className="mb-2 h-12 w-12 text-gray-300" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 4.875c0-.621.504-1.125 1.125-1.125h4.5c.621 0 1.125.504 1.125 1.125v4.5c0 .621-.504 1.125-1.125 1.125h-4.5A1.125 1.125 0 013.75 9.375v-4.5zM3.75 14.625c0-.621.504-1.125 1.125-1.125h4.5c.621 0 1.125.504 1.125 1.125v4.5c0 .621-.504 1.125-1.125 1.125h-4.5a1.125 1.125 0 01-1.125-1.125v-4.5zM13.5 4.875c0-.621.504-1.125 1.125-1.125h4.5c.621 0 1.125.504 1.125 1.125v4.5c0 .621-.504 1.125-1.125 1.125h-4.5a1.125 1.125 0 01-1.125-1.125v-4.5z" />
                          <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 6.75h.75v.75h-.75v-.75zM6.75 16.5h.75v.75h-.75v-.75zM16.5 6.75h.75v.75h-.75v-.75zM13.5 13.5h.75v.75h-.75v-.75zM13.5 19.5h.75v.75h-.75v-.75zM19.5 13.5h.75v.75h-.75v-.75zM19.5 19.5h.75v.75h-.75v-.75zM16.5 16.5h.75v.75h-.75v-.75z" />
                        </svg>
                        <p className="text-xs text-gray-600">No QR code set</p>
                        <p className="mt-1 text-[10px] text-gray-600">Admin can upload one</p>
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex-1 space-y-2 text-sm">
                  <p><span className="font-medium text-text">Account Name:</span> <span className="text-gray-600">{kbzName}</span></p>
                  <p><span className="font-medium text-text">Phone Number:</span> <span className="text-gray-600">{kbzPhone}</span></p>
                  <p><span className="font-medium text-text">Amount to Pay:</span> <span className="font-bold text-primary">{formatPrice(total)}</span></p>
                  {settings?.kbzPayInstructions && (
                    <p className="mt-2 rounded-md bg-white/60 p-2 text-xs text-gray-600">{settings.kbzPayInstructions}</p>
                  )}
                </div>
              </div>

              <div className="mt-5 border-t border-primary/10 pt-4">
                <label className="mb-1.5 block text-sm font-medium text-text">
                  Upload Payment Screenshot
                </label>
                <p className="mb-2 text-xs text-gray-600">Take a screenshot of your KBZ Pay transfer and upload it here.</p>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => setScreenshot(e.target.files?.[0] || null)}
                  className="w-full rounded-lg border border-gray-200 p-2.5 text-sm focus:border-primary focus:outline-none"
                />
                {screenshot && (
                  <div className="mt-3 flex items-center gap-3 rounded-lg border border-sativa/20 bg-sativa/5 p-3">
                    <img
                      src={URL.createObjectURL(screenshot)}
                      alt="Receipt preview"
                      className="h-16 w-16 rounded-md object-cover"
                    />
                    <div>
                      <p className="text-xs font-medium text-sativa">✓ {screenshot.name}</p>
                      <p className="text-[10px] text-gray-600">{(screenshot.size / 1024 / 1024).toFixed(2)} MB</p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </section>

        <section className="rounded-lg border border-gray-100 bg-white p-5">
          <h2 className="mb-3 text-lg font-semibold text-text">Order Summary</h2>
          <div className="space-y-2 text-sm">
            {items.map((item) => (
              <div key={item.key} className="flex justify-between text-gray-600">
                <span>
                  {item.name} x{item.quantity}
                  {item.type === 'Flower' ? ` (${item.weight}g)` : ''}
                </span>
                <span className="font-medium text-text">
                  {formatPrice(
                    item.type === 'Flower'
                      ? item.price * item.weight * item.quantity
                      : (item.price || 0) * item.quantity
                  )}
                </span>
              </div>
            ))}
            <div className="border-t border-gray-100 pt-2">
              <div className="flex justify-between text-gray-600">
                <span>Subtotal</span>
                <span>{formatPrice(subtotal)}</span>
              </div>
            </div>
            <div className="border-t border-gray-100 pt-2 text-lg font-bold text-text">
              <span>Total</span>
              <span>{formatPrice(total)}</span>
            </div>
          </div>

          <button
            onClick={handlePlaceOrder}
            disabled={!canPlaceOrder || submitting}
            className={`mt-4 block w-full rounded-lg py-3 text-center font-semibold transition ${
              canPlaceOrder && !submitting
                ? 'bg-primary text-white hover:bg-primary-dark'
                : 'cursor-not-allowed bg-gray-200 text-gray-400'
            }`}
          >
            {submitting ? 'Placing Order...' : 'Place Order'}
          </button>
          {payment === 'kbzpay' && !screenshot && (
            <p className="mt-2 text-center text-sm text-red-500">
              Please upload your KBZPay payment receipt screenshot to complete the order.
            </p>
          )}
        </section>
      </div>
    </div>
  );
}
