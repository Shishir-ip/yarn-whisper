'use client';
import { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import Link from 'next/link';
import Img from './Img';
import QuickAdd from './QuickAdd';
import { WishButton } from './Wishlist';
import { Icon } from './Icons';
import { effectivePrice, tk } from '@/lib/utils';

export function QuickViewButton({ product }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button className="qv-btn" aria-label={'Quick view ' + product.name} onClick={(e) => { e.preventDefault(); setOpen(true); }}>
        <Icon name="eye" size={16} />
      </button>
      {open && <QuickView product={product} onClose={() => setOpen(false)} />}
    </>
  );
}

function QuickView({ product: p, onClose }) {
  const imgs = p.images?.length ? p.images : ['/logo.jpg'];
  const [i, setI] = useState(0);
  const price = effectivePrice(p);
  const hasDiscount = Number(p.discount_percent) > 0;

  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => { document.removeEventListener('keydown', onKey); document.body.style.overflow = ''; };
  }, [onClose]);

  return createPortal(
    <div className="qv-overlay" onClick={onClose}>
      <div className="qv-card" onClick={e => e.stopPropagation()} role="dialog" aria-label={p.name}>
        <button className="qv-close" aria-label="Close quick view" onClick={onClose}><Icon name="close" size={18} /></button>
        <div className="qv-media">
          <Img key={i} src={imgs[i]} alt={p.name} width={640} height={640} sizes="(max-width: 720px) 88vw, 380px" />
          {imgs.length > 1 && (
            <>
              <button className="qv-nav prev" aria-label="Previous photo" onClick={() => setI(x => (x + imgs.length - 1) % imgs.length)}>
                <Icon name="arrowRight" size={16} style={{ transform: 'rotate(180deg)' }} />
              </button>
              <button className="qv-nav next" aria-label="Next photo" onClick={() => setI(x => (x + 1) % imgs.length)}>
                <Icon name="arrowRight" size={16} />
              </button>
              <span className="qv-count">{i + 1} / {imgs.length}</span>
            </>
          )}
        </div>
        <div className="qv-info">
          <span className="pcard-cat">{p.category || 'Handmade'}</span>
          <h3>{p.name}</h3>
          <div className="pcard-price">
            <span className="price-now">{tk(price)}</span>
            {hasDiscount && <span className="price-was">{tk(p.price)}</span>}
          </div>
          {p.description && <p className="qv-desc">{p.description}</p>}
          <div className="qv-cta">
            <QuickAdd product={p} />
            <Link href={'/product/' + p.slug} className="btn btn-ghost btn-sm" onClick={onClose}>Full details</Link>
            <WishButton product={p} />
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}