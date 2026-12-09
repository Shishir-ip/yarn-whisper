'use client';
import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';

// Optimizes local + Supabase-hosted images via next/image; arbitrary external
// links (pasted in admin) fall back to a plain <img> so they never break.
// Adds a soft blur-up while the photo loads (skipped for cached images).
const HOSTS = ['ddcrcjsjszkbcdyjglrg.supabase.co'];

export default function Img({ src, alt = '', width = 600, height = 600, sizes, priority, className = '', style, onClick, onLoad }) {
  // init = SSR/no-JS (no blur), loading = blur-up, done = sharp
  const [state, setState] = useState('init');
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (el && el.complete && el.naturalWidth > 0) {
      setState('done');
      // preloaded/cached images fire no load event after hydration
      onLoad?.({ target: el });
    } else setState('loading');
  }, [src]);
  const cls = className + (state === 'loading' ? ' img-blur' : '');
  const ok = src && (src.startsWith('/') || HOSTS.some(h => src.includes(h)));
  const loaded = (e) => { setState('done'); onLoad?.(e); };
  if (!ok) return <img ref={ref} src={src} alt={alt} className={cls} style={style} loading="lazy" onClick={onClick} onLoad={loaded} />;
  return (
    <Image
      ref={ref} src={src} alt={alt} width={width} height={height} sizes={sizes}
      priority={priority} className={cls} style={style} onClick={onClick}
      onLoad={loaded}
    />
  );
}