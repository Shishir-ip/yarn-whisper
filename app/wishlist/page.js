'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import ProductCard from '@/components/ProductCard';
import Reveal from '@/components/Reveal';
import Empty from '@/components/Empty';
import { useWishlist } from '@/components/Wishlist';
import { CrochetFlower } from '@/components/YarnDecor';

export default function WishlistPage() {
  const { ids } = useWishlist();
  const [all, setAll] = useState(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    fetch('/api/products').then(r => r.ok ? r.json() : []).then(setAll).catch(() => setAll([]));
    const t = setTimeout(() => setReady(true), 150);
    return () => clearTimeout(t);
  }, []);

  const items = (all || []).filter(p => ids.includes(p.id));

  return (
    <div className="page-enter section" style={{ overflow: 'hidden' }}>
      <CrochetFlower className="float-a" size={70} style={{ top: 30, right: '3%' }} />
      <div className="container">
        <div className="section-head">
          <span className="script">saved for later</span>
          <h2>Your Wishlist</h2>
          <p>Pieces you loved, kept safe on this device — come back anytime.</p>
        </div>
        {!ready || !all ? null : items.length === 0 ? (
          <>
            <Empty icon="heart" title="Nothing saved yet">
              Tap the heart on any product to keep it here for later.
            </Empty>
            <div style={{ textAlign: 'center' }}><Link href="/shop" className="btn">Browse the Shop</Link></div>
          </>
        ) : (
          <div className="grid-products">
            {items.map((p, i) => <Reveal key={p.id} delay={(i % 4) * 75}><ProductCard product={p} /></Reveal>)}
          </div>
        )}
      </div>
    </div>
  );
}
