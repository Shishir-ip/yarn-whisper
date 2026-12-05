'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useCart } from './CartContext';
import { effectivePrice, tk } from '@/lib/utils';

export default function ProductActions({ product }) {
  const { addItem } = useCart();
  const router = useRouter();
  const variants = product.variants || [];
  const [sel, setSel] = useState(() => Object.fromEntries(variants.map(v => [v.name, v.options?.[0] || ''])));
  const [qty, setQty] = useState(1);
  const price = effectivePrice(product);
  const out = product.stock !== null && product.stock !== undefined && Number(product.stock) <= 0;

  const add = () => addItem(product, sel, qty);
  const buy = () => { addItem(product, sel, qty); router.push('/checkout'); };

  return (
    <>
      {variants.map(v => (
        <div className="variant-group" key={v.name}>
          <label>{v.name}</label>
          <div className="variant-opts">
            {(v.options || []).map(o => (
              <button key={o} className={'chip' + (sel[v.name] === o ? ' on' : '')}
                onClick={() => setSel(s => ({ ...s, [v.name]: o }))}>
                {o}
              </button>
            ))}
          </div>
        </div>
      ))}
      <div className="qty-row">
        <div className="qty">
          <button onClick={() => setQty(q => Math.max(1, q - 1))} aria-label="Decrease">−</button>
          <span>{qty}</span>
          <button onClick={() => setQty(q => q + 1)} aria-label="Increase">+</button>
        </div>
        <span style={{ color: '#8a6a52', fontWeight: 700 }}>{tk(price * qty)}</span>
      </div>
      {out ? (
        <div className="save-pill" style={{ background: '#f5dcd8', color: '#93392c' }}>Currently out of stock — message us on Facebook to pre-order</div>
      ) : (
        <div className="pd-actions">
          <button className="btn btn-outline" onClick={add}>Add to Cart 🧺</button>
          <button className="btn" onClick={buy}>Buy Now →</button>
        </div>
      )}
    </>
  );
}