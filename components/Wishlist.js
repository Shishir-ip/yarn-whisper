'use client';
import { useCallback, useEffect, useState } from 'react';
import { Icon } from './Icons';

const KEY = 'yw_wishlist';
const read = () => { try { return JSON.parse(localStorage.getItem(KEY) || '[]'); } catch { return []; } };
const write = (list) => {
  try { localStorage.setItem(KEY, JSON.stringify(list)); } catch {}
  window.dispatchEvent(new Event('yw-wishlist'));
};

export function useWishlist() {
  const [ids, setIds] = useState([]);
  useEffect(() => {
    const sync = () => setIds(read().map(x => x.id));
    sync();
    window.addEventListener('yw-wishlist', sync);
    window.addEventListener('storage', sync);
    return () => { window.removeEventListener('yw-wishlist', sync); window.removeEventListener('storage', sync); };
  }, []);
  const toggle = useCallback((p) => {
    const list = read();
    const has = list.some(x => x.id === p.id);
    write(has ? list.filter(x => x.id !== p.id) : [{ id: p.id, slug: p.slug }, ...list].slice(0, 60));
    return !has;
  }, []);
  return { ids, toggle, count: ids.length };
}

const FLECK_COLORS = ['#d98e8e', '#c98a4b', '#b0713f', '#e3a4b8', '#8a5a3b'];

export function WishButton({ product, className = '', showLabel = false }) {
  const { ids, toggle } = useWishlist();
  const [pop, setPop] = useState(false);
  const [burst, setBurst] = useState(0);
  const saved = ids.includes(product.id);
  const click = (e) => {
    e.preventDefault(); e.stopPropagation();
    const nowSaved = toggle(product);
    setPop(true); setTimeout(() => setPop(false), 350);
    if (nowSaved) setBurst(b => b + 1);
  };
  return (
    <button type="button"
      className={'wish-btn' + (saved ? ' saved' : '') + (pop ? ' pop' : '') + (showLabel ? ' with-label' : '') + ' ' + className}
      onClick={click} aria-pressed={saved}
      aria-label={saved ? 'Remove from wishlist' : 'Save to wishlist'} title={saved ? 'Saved — tap to remove' : 'Save for later'}>
      <Icon name="heart" size={showLabel ? 17 : 18} strokeWidth={1.8} style={saved ? { fill: 'currentColor' } : undefined} />
      {showLabel && <span>{saved ? 'Saved' : 'Save for later'}</span>}
      {burst > 0 && (
        <span className="wish-burst" key={burst} aria-hidden="true">
          {FLECK_COLORS.map((c, i) => {
            const a = (i / FLECK_COLORS.length) * Math.PI * 2 - Math.PI / 2;
            return <span key={i} className="wish-fleck" style={{ background: c, '--fx': `${Math.cos(a) * 24}px`, '--fy': `${Math.sin(a) * 24}px` }} />;
          })}
        </span>
      )}
    </button>
  );
}
