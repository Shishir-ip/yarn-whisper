'use client';
import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { useCart } from './CartContext';
import { flyToCart } from './FlyToCart';
import { effectivePrice, tk } from '@/lib/utils';
import { Icon } from './Icons';
import Img from './Img';

// Slim buy bar that slides up on phones once the main Add-to-Cart
// section has been scrolled past. Hidden on desktop via CSS.
export default function StickyBuyBar({ product }) {
  const { addItem } = useCart();
  const [show, setShow] = useState(false);
  const [added, setAdded] = useState(false);
  const hasVariants = (product.variants || []).length > 0;

  useEffect(() => {
    const anchor = document.getElementById('pd-actions');
    if (!anchor) return;
    const io = new IntersectionObserver(([e]) => {
      setShow(!e.isIntersecting && e.boundingClientRect.top < 0);
    }, { threshold: 0 });
    io.observe(anchor);
    return () => io.disconnect();
  }, [product.id]);

  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const act = (e) => {
    if (hasVariants) {
      document.getElementById('pd-actions')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }
    flyToCart(e.currentTarget, product.images?.[0]);
    addItem(product);
    setAdded(true);
    setTimeout(() => setAdded(false), 1200);
  };

  if (!mounted) return null;
  // Portal to body: the page entrance animation leaves a transform on the
  // wrapper, which would trap position:fixed inside the page instead of the viewport.
  return createPortal(
    <div className={'sticky-buy' + (show ? ' on' : '')} aria-hidden={!show}>
      <Img src={product.images?.[0] || '/logo.jpg'} alt="" width={80} height={80} sizes="44px" />
      <div className="sticky-buy-info">
        <span className="sticky-buy-name">{product.name}</span>
        <span className="sticky-buy-price">{tk(effectivePrice(product))}</span>
      </div>
      <button className={'btn btn-sm' + (added ? ' added' : '')} onClick={act} tabIndex={show ? 0 : -1}>
        {added
          ? <span className="btn-added-label"><Icon name="check" size={15} /> Added</span>
          : hasVariants ? 'Choose' : <><Icon name="basket" size={15} /> Add</>}
      </button>
    </div>,
    document.body
  );
}