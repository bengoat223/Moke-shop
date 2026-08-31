import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';

export default function ProductCard({ product }) {
  const { addItem, removeItem, items } = useCart();
  const { _id, name, type, strain, price, thcContent, cbdContent, description, image, inStock, batchCode } = product;
  const priceValue = price || 0;
  const isFlower = type === 'Flower';

  const [weight, setWeight] = useState(1);
  const [quantity, setQuantity] = useState(1);
  const [addedToCart, setAddedToCart] = useState(false);

  const cartKey = `${_id}-${weight}`;
  const isInCart = items.some((i) => i.key === cartKey);

  const computedPrice = isFlower ? priceValue * weight * quantity : priceValue * quantity;

  const handleAddToCart = () => {
    const success = addItem(product, isFlower ? weight : 1, quantity);
    if (success) {
      setAddedToCart(true);
    }
  };

  const handleRemove = () => {
    removeItem(cartKey);
    setAddedToCart(false);
  };

  const decrementWeight = () => {
    if (isFlower && weight > 1) setWeight((w) => w - 1);
  };

  const incrementWeight = () => {
    if (isFlower && weight < 28) setWeight((w) => w + 1);
  };

  const decrementQty = () => {
    if (quantity > 1) setQuantity((q) => q - 1);
  };

  const incrementQty = () => {
    setQuantity((q) => q + 1);
  };

  return (
    <div className="group relative flex h-full flex-col rounded border border-gray-200">
      {/* Product Image */}
      <div className="relative w-full aspect-[4/3] overflow-hidden">
        {image ? (
          <img
            src={image}
            alt={name}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
            referrerPolicy="no-referrer"
            onError={(e) => {
              e.target.src = 'https://images.unsplash.com/photo-1568644396922-5c3bfae12521?auto=format&fit=crop&w=800&q=80';
            }}
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-gray-100 text-4xl text-gray-300">
            🌿
          </div>
        )}

        {/* Stock Alert Overlay */}
        {!inStock && (
          <div className="absolute inset-0 flex items-center justify-center bg-primary/20 p-4 backdrop-blur-sm">
            <div className="rounded-full border border-red-500 bg-red-500/20 px-3.5 py-1.5 text-xs font-bold text-red-300 shadow">
              Out of Stock
            </div>
          </div>
        )}

        {/* Cannabinoid Badges Overlay */}
        <div className="absolute bottom-2 left-2 font-mono text-xs">
          <span className="rounded border border-gray-500 bg-gray-800/80 px-2 py-0.5 text-gray-300 shadow">
            THC: {thcContent}
          </span>
          <span className="rounded border border-gray-500 bg-gray-800/80 px-2 py-0.5 text-gray-300 shadow">
            CBD: {cbdContent}
          </span>
        </div>
      </div>

      {/* Card Body */}
      <div className="flex flex-1 flex-col justify-between p-2.5">
        <h3 className="text-[11px] font-bold uppercase tracking-wider text-text line-clamp-1">
          {name}
        </h3>

        <p className="mt-1 text-xs text-text-muted line-clamp-2">
          {description}
        </p>

        {/* Strain Tag */}
        <div className="mt-1.5 flex items-center gap-1">
          <span
            className={`rounded border px-2.5 py-0.5 text-[10px] font-bold uppercase ${
              strain === 'Sativa'
                ? 'border-sativa bg-sativa/10 text-sativa'
                : strain === 'Indica'
                  ? 'border-warning bg-warning/10 text-warning'
                  : 'border-primary bg-primary/10 text-primary'
            }`}
          >
            {strain}
          </span>
          <span className="hidden text-[9px] uppercase text-text-muted sm:inline">
            {batchCode}
          </span>
        </div>

        {/* Quantity / Weight Selector */}
        {inStock && (
          <div className="mt-2 flex items-center gap-2">
            {isFlower ? (
              <>
                <button
                  onClick={decrementWeight}
                  disabled={weight <= 1}
                  className="flex h-6 w-6 items-center justify-center rounded-md border border-gray-200 text-sm font-medium text-gray-500 transition hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  −
                </button>
                <span className="w-10 text-center text-sm font-semibold text-text">{weight}g</span>
                <button
                  onClick={incrementWeight}
                  disabled={weight >= 28}
                  className="flex h-6 w-6 items-center justify-center rounded-md border border-gray-200 text-sm font-medium text-gray-500 transition hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  +
                </button>
              </>
            ) : (
              <>
                <button
                  onClick={decrementQty}
                  disabled={quantity <= 1}
                  className="flex h-6 w-6 items-center justify-center rounded-md border border-gray-200 text-sm font-medium text-gray-500 transition hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  −
                </button>
                <span className="w-10 text-center text-sm font-semibold text-text">×{quantity}</span>
                <button
                  onClick={incrementQty}
                  className="flex h-6 w-6 items-center justify-center rounded-md border border-gray-200 text-sm font-medium text-gray-500 transition hover:bg-gray-100"
                >
                  +
                </button>
              </>
            )}
          </div>
        )}
      </div>

      {/* Footer / Price & Actions */}
      <div className="mt-auto border-t border-gray-200 bg-gray-50 p-2.5 text-text">
        <div className="text-xs font-medium uppercase text-text-muted">Price:</div>
        <div className="text-sm font-bold">{computedPrice.toLocaleString()} MMK</div>

        {inStock && (
          <div className="mt-2 space-y-2">
            {!addedToCart && !isInCart ? (
              <button
                onClick={handleAddToCart}
                className="w-full rounded-lg bg-primary py-2 text-sm font-semibold text-white transition hover:bg-primary-dark"
              >
                Add to Cart
              </button>
            ) : (
              <div className="flex items-center justify-end gap-1.5">
                <button
                  onClick={handleRemove}
                  className="rounded-lg border-2 border-warning px-3 py-1.5 text-xs font-semibold text-warning transition hover:bg-warning/5"
                >
                  Remove
                </button>
                <Link
                  to="/cart"
                  className="rounded-lg border-2 border-primary px-3 py-1.5 text-xs font-semibold text-primary transition hover:bg-primary/5"
                >
                  View Cart
                </Link>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
