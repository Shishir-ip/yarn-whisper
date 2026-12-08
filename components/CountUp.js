'use client';
import { useEffect, useRef, useState } from 'react';

// Counts from 0 to value when scrolled into view. Respects reduced motion.
export default function CountUp({ value, format, duration = 900 }) {
  const n = Number(value) || 0;
  const [v, setV] = useState(0);
  const ref = useRef(null);
  const started = useRef(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { setV(n); return; }
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting || started.current) return;
      started.current = true;
      io.disconnect();
      const t0 = performance.now();
      const tick = (t) => {
        const p = Math.min(1, (t - t0) / duration);
        setV(Math.round(n * (1 - Math.pow(1 - p, 3))));
        if (p < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    }, { threshold: 0.4 });
    io.observe(el);
    return () => io.disconnect();
  }, [n, duration]);
  return <span ref={ref}>{format ? format(v) : v.toLocaleString('en-US')}</span>;
}