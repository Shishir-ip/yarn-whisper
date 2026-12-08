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

export function WishButton({ product, className = '', showLabel = false }) {
  const { ids, toggle } = useWishlist();
  const [pop, setPop] = useState(false);
  const saved = ids.includes(product.id);
  const click = (e) => {
    e.preventDefault(); e.stopPropagation();
    toggle(product);
    setPop(true); setTimeout(() => setPop(false), 350);
  };
  return (
    <button type="button"
      className={'wish-btn' + (saved ? ' saved' : '') + (pop ? ' pop' : '') + (showLabel ? ' with-label' : '') + ' ' + className}
      onClick={click} aria-pressed={saved}
      aria-label={saved ? 'Remove from wishlist' : 'Save to wishlist'} title={saved ? 'Saved — tap to remove' : 'Save for later'}>
      <Icon name="heart" size={showLabel ? 17 : 18} strokeWidth={1.8} style={saved ? { fill: 'currentColor' } : undefined} />
      {showLabel && <span>{saved ? 'Saved' : 'Save for later'}</span>}
    </button>
  );
}
