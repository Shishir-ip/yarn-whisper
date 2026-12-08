'use client';
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import Img from './Img';

export default function HeroCarousel({ banners, heroTitle, heroSubtitle }) {
  const slides = banners.length ? banners : [{
    id: 'default', image_url: '/cover.jpg', link: '/shop',
    title: heroTitle || 'Bespoke Crochet Artistry',
    subtitle: heroSubtitle || 'Handmade flowers, clips, keychains and keepsakes — crocheted stitch by stitch, just for you.',
  }];
  const [i, setI] = useState(0);
  const touchX = useRef(null);
  const sectionRef = useRef(null);
  useEffect(() => {
    if (slides.length < 2) return;
    const t = setInterval(() => setI(x => (x + 1) % slides.length), 5500);
    return () => clearInterval(t);
  }, [slides.length]);
  // gentle scroll parallax on the banner image (reduced-motion safe)
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const el = sectionRef.current;
    if (!el) return;
    let raf = 0;
    const f = () => {
      raf = 0;
      const r = el.getBoundingClientRect();
      const prog = Math.min(1, Math.max(0, -r.top / (r.height || 1)));
      el.style.setProperty('--hero-shift', (prog * 16).toFixed(1) + 'px');
      el.style.setProperty('--hero-scale', (1 + prog * 0.05).toFixed(3));
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(f); };
    f();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => { window.removeEventListener('scroll', onScroll); if (raf) cancelAnimationFrame(raf); };
  }, []);
  const swipe = (e) => {
    if (touchX.current == null || slides.length < 2) return;
    const dx = e.changedTouches[0].clientX - touchX.current;
    if (Math.abs(dx) > 40) setI(x => (x + (dx < 0 ? 1 : slides.length - 1)) % slides.length);
    touchX.current = null;
  };
  return (
    <section className="hero" ref={sectionRef}>
      <div className="hero-carousel" onTouchStart={e => { touchX.current = e.touches[0].clientX; }} onTouchEnd={swipe}>
        {slides.map((b, idx) => (
          <div key={b.id} className={'hero-slide' + (idx === i ? ' on' : '')}>
            <div className="hero-copy">
              <h1>{b.title || heroTitle}</h1>
              <p>{b.subtitle || heroSubtitle}</p>
              <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
                <Link href={b.link || '/shop'} className="btn">Shop the collection</Link>
                <Link href="/campaigns" className="btn btn-outline">Campaigns</Link>
              </div>
            </div>
            <div className="hero-media">
              <Img src={b.image_url} alt={b.title || 'Yarn Whisper'} width={1696} height={624} sizes="(max-width: 720px) 100vw, 56vw" priority={idx === 0} />
            </div>
          </div>
        ))}
        {slides.length > 1 && (
          <div className="hero-dots">
            {slides.map((b, idx) => (
              <button key={b.id} className={idx === i ? 'on' : ''} onClick={() => setI(idx)} aria-label={'Slide ' + (idx + 1)} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}