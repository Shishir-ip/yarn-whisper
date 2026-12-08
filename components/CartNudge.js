'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useCart } from './CartContext';
import { tk } from '@/lib/utils';
import { Icon } from './Icons';

// Gentle return-visit nudge: shows only when the cart already had items at
// page load (i.e. the visitor came back), once per session, dismissible.
export default function CartNudge() {
  const { items, count, total, loaded } = useCart();
  const path = usePathname();
  const [show, setShow] = useState(false);

  useEffect(() => {
    if (!loaded || !items.length) return;
    try { if (sessionStorage.getItem('yw_nudge_x')) return; } catch {}
    const t = setTimeout(() => setShow(true), 1600);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loaded]);

  if (!show || !items.length) return null;
  if (/^\/(cart|checkout|admin|track)/.test(path)) return null;

  const dismiss = () => {
    try { sessionStorage.setItem('yw_nudge_x', '1'); } catch {}
    setShow(false);
  };

  return (
    <div className="cart-nudge" role="status">
      <Icon name="yarn" size={18} />
      <span className="cart-nudge-text">
        Your basket is waiting — {count} {count === 1 ? 'piece' : 'pieces'} · <strong>{tk(total)}</strong>
      </span>
      <Link href="/cart" className="btn btn-sm" onClick={dismiss}>View cart</Link>
      <button className="cart-nudge-x" onClick={dismiss} aria-label="Dismiss"><Icon name="close" size={15} /></button>
    </div>
  );
}