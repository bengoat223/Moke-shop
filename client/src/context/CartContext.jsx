import { createContext, useContext, useState, useCallback } from 'react';

const CartContext = createContext(null);

const DAILY_GRAM_LIMIT = 28;
const DAILY_MG_EDIBLE_LIMIT = 1000;

function parseThcMg(thcContent) {
  if (!thcContent) return 0;
  const str = String(thcContent);
  const num = parseFloat(str);
  if (str.endsWith('mg')) return num;
  if (str.endsWith('%')) return num * 10;
  return num;
}

export function CartProvider({ children }) {
  const [items, setItems] = useState([]);
  const [toast, setToast] = useState(null);

  const totalGrams = items.reduce((sum, item) => {
    if (item.type === 'Flower') return sum + item.weight * item.quantity;
    return sum;
  }, 0);

  const totalMgEdibles = items.reduce((sum, item) => {
    if (item.type === 'Edibles') {
      return sum + parseThcMg(item.thcContent) * item.quantity;
    }
    return sum;
  }, 0);

  const canAddFlower = useCallback(
    (weight, qty) => {
      return totalGrams + weight * qty <= DAILY_GRAM_LIMIT;
    },
    [totalGrams]
  );

  const canAddEdible = useCallback(
    (thcMg) => {
      return totalMgEdibles + thcMg <= DAILY_MG_EDIBLE_LIMIT;
    },
    [totalMgEdibles]
  );

  const showToast = (message) => {
    setToast(message);
    setTimeout(() => setToast(null), 4000);
  };

  const addItem = (product, weight = 1, qty = 1) => {
    const isFlower = product.type === 'Flower';

    if (isFlower && !canAddFlower(weight, qty)) {
      showToast(`You have reached your daily legal limit of ${DAILY_GRAM_LIMIT}g of flower.`);
      return false;
    }

    if (product.type === 'Edibles') {
      const thcMg = parseThcMg(product.thcContent) * qty;
      if (!canAddEdible(thcMg)) {
        showToast(`You have reached your daily edible THC limit of ${DAILY_MG_EDIBLE_LIMIT}mg.`);
        return false;
      }
    }

    setItems((prev) => {
      const key = `${product._id}-${weight}`;
      const existing = prev.find((i) => i.key === key);
      if (existing) {
        return prev.map((i) =>
          i.key === key ? { ...i, quantity: i.quantity + qty } : i
        );
      }
      return [
        ...prev,
        {
          key,
          productId: product._id,
          name: product.name,
          type: product.type,
          strain: product.strain,
          weight,
          quantity: qty,
          price: product.price,
          thcContent: product.thcContent,
        },
      ];
    });
    return true;
  };

  const removeItem = (key) => {
    setItems((prev) => prev.filter((i) => i.key !== key));
  };

  const updateQuantity = (key, qty) => {
    if (qty <= 0) {
      removeItem(key);
      return;
    }
    setItems((prev) =>
      prev.map((i) => (i.key === key ? { ...i, quantity: qty } : i))
    );
  };

  const clearCart = () => setItems([]);

  const getItemPrice = (item) => {
    if (item.type === 'Flower') return item.price * item.weight * item.quantity;
    return (item.price || 0) * item.quantity;
  };

  const subtotal = items.reduce((sum, item) => sum + getItemPrice(item), 0);
  const total = subtotal;

  return (
    <CartContext.Provider
      value={{
        items,
        totalGrams,
        totalMgEdibles,
        subtotal,
        total,
        toast,
        addItem,
        removeItem,
        updateQuantity,
        clearCart,
        canAddFlower,
        canAddEdible,
        getItemPrice,
        DAILY_GRAM_LIMIT,
        DAILY_MG_EDIBLE_LIMIT,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
}
