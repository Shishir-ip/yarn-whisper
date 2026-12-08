'use client';
import { useEffect, useState } from 'react';
import { Icon } from './Icons';

export function ScrollProgress() {
  const [p, setP] = useState(0);
  useEffect(() => {
    const f = () => {
      const h = document.documentElement;
      const max = h.scrollHeight - h.clientHeight;
      setP(max > 0 ? h.scrollTop / max : 0);
    };
    f();
    window.addEventListener('scroll', f, { passive: true });
    window.addEventListener('resize', f);
    return () => { window.removeEventListener('scroll', f); window.removeEventListener('resize', f); };
  }, []);
  return <div className="scroll-progress" style={{ transform: `scaleX(${p})` }} aria-hidden="true" />;
}

// Gentle 3D tilt on category tiles — desktop pointers only, reduced-motion safe.
export function TileTilt() {
  useEffect(() => {
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let cur = null;
    const reset = (t) => { if (t) t.style.transform = ''; };
    const move = (e) => {
      const t = e.target.closest ? e.target.closest('.cat-tile') : null;
      if (cur && cur !== t) { reset(cur); cur = null; }
      if (!t) return;
      cur = t;
      const r = t.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      t.style.transform = `perspective(600px) rotateX(${(-y * 4).toFixed(2)}deg) rotateY(${(x * 4).toFixed(2)}deg) translateY(-2px)`;
    };
    const out = (e) => {
      const t = e.target.closest ? e.target.closest('.cat-tile') : null;
      if (t) { reset(t); if (cur === t) cur = null; }
    };
    document.addEventListener('mousemove', move, { passive: true });
    document.addEventListener('mouseout', out, { passive: true });
    return () => { document.removeEventListener('mousemove', move); document.removeEventListener('mouseout', out); };
  }, []);
  return null;
}

export function BackToTop() {
  const [show, setShow] = useState(false);
  useEffect(() => {
    const f = () => setShow(window.scrollY > 600);
    f();
    window.addEventListener('scroll', f, { passive: true });
    return () => window.removeEventListener('scroll', f);
  }, []);
  return (
    <button className={'back-top' + (show ? ' show' : '')} onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} aria-label="Back to top">
      <Icon name="yarn" size={22} />
    </button>
  );
}