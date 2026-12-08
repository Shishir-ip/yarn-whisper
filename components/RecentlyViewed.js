'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import ProductCard from './ProductCard';
import Reveal from './Reveal';
import { Icon } from './Icons';

const KEY = 'yw_viewed';

// Records a product view on the device (mounted on product pages).
export function TrackView({ slug }) {
  useEffect(() => {
    try {
      const list = JSON.parse(localStorage.getItem(KEY) || '[]').filter(s => s !== slug);
      localStorage.setItem(KEY, JSON.stringify([slug, ...list].slice(0, 8)));
    } catch {}
  }, [slug]);
  return null;
}

// "Recently viewed" row — renders only when this device has history.
export default function RecentlyViewed() {
  const [items, setItems] = useState(null);
  useEffect(() => {
    let slugs = [];
    try { slugs = JSON.parse(localStorage.getItem(KEY) || '[]'); } catch {}
    if (!slugs.length) return;
    fetch('/api/products').then(r => r.ok ? r.json() : []).then(all => {
      const list = slugs.map(s => all.find(p => p.slug === s)).filter(Boolean).slice(0, 4);
      if (list.length) setItems(list);
    }).catch(() => {});
  }, []);
  if (!items) return null;
  return (
    <section className="section cat-section">
      <div className="container">
        <Reveal className="cat-head">
          <h2><Icon name="clock" size={20} /> Recently viewed</h2>
          <Link className="see-all" href="/shop">Browse all <Icon name="arrowRight" size={15} /></Link>
        </Reveal>
        <div className="prow">
          {items.map((p, i) => <Reveal key={p.id} delay={i * 60}><ProductCard product={p} /></Reveal>)}
        </div>
      </div>
    </section>
  );
}
