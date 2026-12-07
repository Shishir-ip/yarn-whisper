'use client';
import { useEffect, useRef } from 'react';
import ScrollFloat from './ScrollFloat';

const SPEED = { 'float-a': 0.1, 'float-b': -0.07, 'float-c': 0.05 };
const speedOf = (className = '') => {
  for (const k of Object.keys(SPEED)) if (className.includes(k)) return SPEED[k];
  return 0.08;
};

export function YarnBall({ size = 80, color = '#b0713f', light = '#c89b7b', className = '', style }) {
  return (
    <ScrollFloat className={'yarn-float ' + className} style={style} speed={speedOf(className)}>
      <svg width={size} height={size * 1.15} viewBox="0 0 100 115" fill="none">
        <circle cx="50" cy="46" r="38" fill={light} opacity=".35" />
        <circle cx="50" cy="46" r="38" stroke={color} strokeWidth="2.5" fill="none" />
        <path d="M15 34 Q50 18 85 34 M13 46 Q50 30 87 46 M15 58 Q50 44 85 58 M22 70 Q50 58 78 70" stroke={color} strokeWidth="2" fill="none" strokeLinecap="round" />
        <path d="M30 12 Q44 46 30 80 M50 8 Q62 46 50 84 M68 13 Q78 46 66 79" stroke={color} strokeWidth="1.6" fill="none" opacity=".65" strokeLinecap="round" />
        <path d="M84 62 Q98 78 88 96 Q80 110 62 108" stroke={color} strokeWidth="2.2" fill="none" strokeLinecap="round" strokeDasharray="1 7" />
      </svg>
    </ScrollFloat>
  );
}

export function CrochetFlower({ size = 70, color = '#b0713f', className = '', style }) {
  const petals = [0, 60, 120, 180, 240, 300];
  return (
    <ScrollFloat className={'yarn-float ' + className} style={style} speed={speedOf(className)}>
      <svg width={size} height={size} viewBox="0 0 100 100" fill="none">
        {petals.map(a => (
          <ellipse key={a} cx="50" cy="28" rx="13" ry="20" fill={color} opacity=".28" transform={`rotate(${a} 50 50)`} />
        ))}
        {petals.map(a => (
          <ellipse key={'s' + a} cx="50" cy="28" rx="13" ry="20" stroke={color} strokeWidth="1.8" fill="none" strokeDasharray="3 4" transform={`rotate(${a} 50 50)`} />
        ))}
        <circle cx="50" cy="50" r="10" fill={color} opacity=".55" />
        <circle cx="50" cy="50" r="10" stroke={color} strokeWidth="1.8" fill="none" />
      </svg>
    </ScrollFloat>
  );
}

// Signature stitch line — draws itself across when scrolled into view.
export function ThreadLine({ className = '', style }) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { el.classList.add('drawn'); io.disconnect(); }
    }, { threshold: 0.3 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <svg ref={ref} className={'thread-line ' + className} style={{ display: 'block', width: '100%', height: 40, ...style }} viewBox="0 0 1200 40" preserveAspectRatio="none" aria-hidden="true">
      <path d="M0 20 Q150 0 300 20 T600 20 T900 20 T1200 20" stroke="#b0713f" strokeWidth="1.6" fill="none" opacity=".35" strokeDasharray="6 6" />
    </svg>
  );
}

export function Hook({ size = 60, className = '', style }) {
  return (
    <ScrollFloat className={'yarn-float ' + className} style={style} speed={speedOf(className)}>
      <svg width={size} height={size} viewBox="0 0 100 100" fill="none">
        <path d="M20 88 L70 26 Q78 14 70 10 Q62 6 58 16 L56 22" stroke="#7b4a2d" strokeWidth="5" strokeLinecap="round" fill="none" />
        <rect x="14" y="80" width="16" height="10" rx="5" transform="rotate(-50 22 85)" fill="#c89b7b" />
      </svg>
    </ScrollFloat>
  );
}