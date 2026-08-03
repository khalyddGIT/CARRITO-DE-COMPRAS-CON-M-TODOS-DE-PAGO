import React, { createContext, useContext, useState, useEffect } from 'react';
import { Product } from '@org/models';

export interface CartItem {
  product: Product;
  quantity: number;
}

interface CartContextType {
  cart: CartItem[];
  addToCart: (product: Product, quantity?: number) => void;
  removeFromCart: (productId: string) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void;
  cartCount: number;
  cartTotal: number;
  checkout: (method: 'stripe' | 'mercadopago' | 'paypal') => Promise<{ success: boolean; url?: string; orderId?: string; error?: string }>;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [cart, setCart] = useState<CartItem[]>(() => {
    const saved = localStorage.getItem('cart');
    return saved ? JSON.parse(saved) : [];
  });

  useEffect(() => {
    localStorage.setItem('cart', JSON.stringify(cart));
  }, [cart]);

  const addToCart = (product: Product, quantity = 1) => {
    setCart((prev) => {
      const existing = prev.find((item) => item.product.id === product.id);
      if (existing) {
        return prev.map((item) =>
          item.product.id === product.id ? { ...item, quantity: item.quantity + quantity } : item
        );
      }
      return [...prev, { product, quantity }];
    });
  };

  const removeFromCart = (productId: string) => {
    setCart((prev) => prev.filter((item) => item.product.id !== productId));
  };

  const updateQuantity = (productId: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(productId);
      return;
    }
    setCart((prev) =>
      prev.map((item) => (item.product.id === productId ? { ...item, quantity } : item))
    );
  };

  const clearCart = React.useCallback(() => {
    setCart([]);
    if (typeof window !== 'undefined') {
      localStorage.removeItem('cart');
      localStorage.setItem('cart', '[]');
    }
  }, []);



  const cartCount = cart.reduce((total, item) => total + item.quantity, 0);
  const cartTotal = cart.reduce((total, item) => total + item.product.price * item.quantity, 0);

  const checkout = async (method: 'stripe' | 'mercadopago' | 'paypal') => {
    try {
      const items = cart.map((item) => ({
        id: item.product.id,
        name: item.product.name,
        price: item.product.price,
        quantity: item.quantity,
        imageUrl: item.product.imageUrl,
      }));

      const baseUrl = 'http://localhost:3333/api';

      if (method === 'stripe') {
        const res = await fetch(`${baseUrl}/checkout/stripe`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            items,
            successUrl: `${window.location.origin}/checkout?status=success`,
            cancelUrl: `${window.location.origin}/checkout?status=cancel`,
          }),
        });
        const data = await res.json();
        if (data.success && data.url) {
          return { success: true, url: data.url };
        }
        throw new Error(data.error || 'Stripe checkout initialization failed');
      } 
      
      if (method === 'mercadopago') {
        const res = await fetch(`${baseUrl}/checkout/mercadopago`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            items,
            successUrl: `${window.location.origin}/checkout?status=success`,
            cancelUrl: `${window.location.origin}/checkout?status=cancel`,
          }),
        });
        const data = await res.json();
        if (data.success && data.url) {
          return { success: true, url: data.url };
        }
        throw new Error(data.error || 'Mercado Pago preference creation failed');
      }

      if (method === 'paypal') {
        const res = await fetch(`${baseUrl}/checkout/paypal/create`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ items }),
        });
        const data = await res.json();
        if (data.success && data.id) {
          return { success: true, orderId: data.id };
        }
        throw new Error(data.error || 'PayPal order creation failed');
      }

      return { success: false, error: 'Unknown payment method' };
    } catch (err) {
      console.error('Checkout error:', err);
      return { success: false, error: err instanceof Error ? err.message : 'Checkout failed' };
    }
  };

  return (
    <CartContext.Provider
      value={{
        cart,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        cartCount,
        cartTotal,
        checkout,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};
