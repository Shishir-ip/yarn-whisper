'use client';
import { useRouter, useSearchParams } from 'next/navigation';
import { useState } from 'react';

export default function ShopToolbar({ categories }) {
  const router = useRouter();
  const params = useSearchParams();
  const [q, setQ] = useState(params.get('q') || '');
  const cat = params.get('category') || '';
  const sort = params.get('sort') || 'new';

  const go = (changes) => {
    const p = new URLSearchParams(params.toString());
    for (const [k, v] of Object.entries(changes)) {
      if (v) p.set(k, v); else p.delete(k);
    }
    router.push('/shop' + (p.toString() ? '?' + p.toString() : ''));
  };

  return (
    <div className="toolbar">
      <form onSubmit={e => { e.preventDefault(); go({ q }); }} style={{ flex: 1, minWidth: 200, display: 'flex' }}>
        <input type="search" placeholder="Search flowers, clips, keychains…" value={q}
          onChange={e => setQ(e.target.value)} style={{ width: '100%' }} />
      </form>
      <select value={sort} onChange={e => go({ sort: e.target.value })} aria-label="Sort">
        <option value="new">Newest first</option>
        <option value="price-asc">Price: low → high</option>
        <option value="price-desc">Price: high → low</option>
        <option value="name">Name A–Z</option>
      </select>
      <div className="chips-scroll">
        <button className={'chip' + (!cat ? ' on' : '')} onClick={() => go({ category: '' })}>All</button>
        {categories.map(c => (
          <button key={c} className={'chip' + (cat === c ? ' on' : '')} onClick={() => go({ category: c })}>{c}</button>
        ))}
      </div>
    </div>
  );
}