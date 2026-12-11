'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useCart } from './CartContext';
import { selectionPrice, tk, SITE_URL } from '@/lib/utils';
import { Icon } from './Icons';
import { flyToCart } from './FlyToCart';

// Yarn-tone palette for colour swatches. Unknown names fall back to text chips.
const YARN_COLORS = {
  'red': '#b8433a', 'deep red': '#8e2f2c', 'maroon': '#7c2f35',
  'pink': '#e3a4b8', 'dusty pink': '#d3a49e', 'blush': '#ecc8c1',
  'cream': '#f2e8de', 'beige': '#d9c7a7', 'white': '#faf6f0',
  'yellow': '#e6c25a', 'sunset yellow': '#e2a33c', 'mustard': '#cf9f3f',
  'black': '#3a3230', 'forest green': '#4c6b45', 'green': '#6a8f5f',
  'terracotta': '#c1683c', 'brown': '#8a5a3b', 'blue': '#7d9bb5', 'dusty blue': '#93a9bd',
  'lavender': '#b39cc9', 'purple': '#8d76b0', 'orange': '#d98e4a',
};

function swatchColors(option) {
  const parts = String(option).split('&').map(s => s.trim().toLowerCase());
  const cols = parts.map(p => YARN_COLORS[p]).filter(Boolean);
  return cols.length === parts.length && cols.length > 0 ? cols : null;
}

function Swatch({ cols, on, label, onClick }) {
  const bg = cols.length === 1 ? cols[0]
    : `linear-gradient(135deg, ${cols[0]} 0 50%, ${cols[1]} 50% 100%)`;
  return (
    <button type="button" className={'swatch' + (on ? ' on' : '')} style={{ background: bg }}
      title={label} aria-label={label} aria-pressed={on} onClick={onClick} />
  );
}

export default function ProductActions({ product, whatsapp }) {
  const { addItem } = useCart();
  const router = useRouter();
  const variants = product.variants || [];
  const [sel, setSel] = useState(() => Object.fromEntries(variants.map(v => [v.name, v.options?.[0] || ''])));
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  const price = selectionPrice(product, sel);
  const out = product.stock !== null && product.stock !== undefined && Number(product.stock) <= 0;

  const add = (e) => {
    flyToCart(e.currentTarget, product.images?.[0]); addItem(product, sel, qty);
    setAdded(true); setTimeout(() => setAdded(false), 1200);
  };
  const buy = (e) => { flyToCart(e.currentTarget, product.images?.[0]); addItem(product, sel, qty, true); router.push('/checkout'); };

  return (
    <>
      {variants.map(v => {
        const isColour = /colou?r/i.test(v.name);
        const opts = v.options || [];
        const swatchable = isColour && opts.every(o => swatchColors(o));
        return (
          <div className="variant-group" key={v.name}>
            <label>{v.name}{swatchable && sel[v.name] ? <span className="variant-sel"> — {sel[v.name]}</span> : null}</label>
            {swatchable ? (
              <div className="swatch-row">
                {opts.map(o => (
                  <Swatch key={o} cols={swatchColors(o)} on={sel[v.name] === o} label={o}
                    onClick={() => setSel(s => ({ ...s, [v.name]: o }))} />
                ))}
              </div>
            ) : (
              <div className="variant-opts">
                {opts.map(o => (
                  <button key={o} className={'chip' + (sel[v.name] === o ? ' on' : '')}
                    onClick={() => setSel(s => ({ ...s, [v.name]: o }))}>
                    {o}{v.prices && Number(v.prices[o]) > 0 ? <span className="chip-price"> · {tk(v.prices[o])}</span> : null}
                  </button>
                ))}
              </div>
            )}
          </div>
        );
      })}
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
          <button className={'btn btn-outline' + (added ? ' added' : '')} onClick={add}>
            {added ? <span className="btn-added-label"><Icon name="check" size={15} /> Added</span> : 'Add to cart'}
          </button>
          <button className="btn" onClick={buy}>Buy now</button>
        </div>
      )}
      {whatsapp && !out && (
        <a
          className="wa-btn"
          href={'https://wa.me/' + whatsapp.replace(/\D/g, '') + '?text=' + encodeURIComponent(`Hi Yarn Whisper! I'd like to order: ${product.name} (${tk(price)})\n${SITE_URL}/product/${product.slug}`)}
          target="_blank" rel="noopener"
        >
          <Icon name="chat" size={17} /> Order via WhatsApp
        </a>
      )}
    </>
  );
}