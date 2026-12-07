'use client';
import { useEffect, useRef } from 'react';

// Moves an element gently as the page scrolls (parallax). No idle looping motion.
export default function ScrollFloat({ children, speed = 0.08, className = '', style }) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let base = 0, raf = 0;
    const measure = () => {
      el.style.transform = '';
      const r = el.getBoundingClientRect();
      base = r.top + window.scrollY + r.height / 2;
    };
    const update = () => {
      raf = 0;
      const mid = base - window.scrollY - window.innerHeight / 2;
      const dy = Math.max(-60, Math.min(60, -mid * speed));
      el.style.transform = `translateY(${dy.toFixed(1)}px) rotate(${(dy * 0.06).toFixed(2)}deg)`;
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(update); };
    const onResize = () => { measure(); onScroll(); };
    measure(); update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [speed]);
  return <div ref={ref} className={className} style={style}>{children}</div>;
}