'use client';
import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { effectivePrice, variantPrice } from '@/lib/utils';
import CartNudge from './CartNudge';

const CartCtx = createContext(null);
const KEY = 'yw_cart_v1';

export function CartProvider({ children }) {
  const [items, setItems] = useState([]);
  const [toasts, setToasts] = useState([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    try { setItems(JSON.parse(localStorage.getItem(KEY)) || []); } catch {}
    setLoaded(true);
  }, []);
  useEffect(() => {
    if (loaded) localStorage.setItem(KEY, JSON.stringify(items));
  }, [items, loaded]);

  const toast = useCallback((msg) => {
    const id = Date.now() + Math.random();
    setToasts(t => [...t, { id, msg }]);
    setTimeout(() => setToasts(t => t.filter(x => x.id !== id)), 2600);
  }, []);

  const addItem = useCallback((product, variants = {}, qty = 1, silent = false) => {
    const key = product.id + '|' + JSON.stringify(variants);
    setItems(prev => {
      const found = prev.find(i => i.key === key);
      if (found) return prev.map(i => i.key === key ? { ...i, qty: i.qty + qty } : i);
      return [...prev, {
        key, id: product.id, slug: product.slug, name: product.name,
        image: product.images?.[0] || '/logo.jpg',
        price: Number(variantPrice(product, variants) ?? product.price), discount_percent: Number(product.discount_percent) || 0,
        variants, qty,
      }];
    });
    if (!silent) toast('Added to cart');
  }, [toast]);

  const removeItem = useCallback(key => setItems(prev => prev.filter(i => i.key !== key)), []);
  const setQty = useCallback((key, qty) => {
    setItems(prev => qty <= 0 ? prev.filter(i => i.key !== key) : prev.map(i => i.key === key ? { ...i, qty } : i));
  }, []);
  const clear = useCallback(() => setItems([]), []);

  const count = items.reduce((s, i) => s + i.qty, 0);
  const subtotal = items.reduce((s, i) => s + Number(i.price) * i.qty, 0);
  const total = items.reduce((s, i) => s + effectivePrice(i) * i.qty, 0);
  const savings = subtotal - total;

  return (
    <CartCtx.Provider value={{ items, addItem, removeItem, setQty, clear, count, subtotal, total, savings, toast, loaded }}>
      {children}
      <CartNudge />
      <div className="toast-wrap">
        {toasts.map(t => <div key={t.id} className="toast">{t.msg}</div>)}
      </div>
    </CartCtx.Provider>
  );
}

export function useCart() { return useContext(CartCtx); }