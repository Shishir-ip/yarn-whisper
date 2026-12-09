'use client';
import { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import Img from './Img';
import { Icon } from './Icons';

const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
const dist = (t) => Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY);

export default function Gallery({ images, name }) {
  const imgs = images?.length ? images : ['/logo.jpg'];
  const [i, setI] = useState(0);
  const [box, setBox] = useState(false);
  const [scale, setScale] = useState(1);
  const [pos, setPos] = useState({ x: 0, y: 0 });
  const [dragX, setDragX] = useState(0);
  const [gesturing, setGesturing] = useState(false);
  const g = useRef({ mode: null, x0: 0, y0: 0, pinch0: 0, scale0: 1, pos0: { x: 0, y: 0 }, moved: false, suppressClick: false });
  const zoomed = scale > 1.02;

  useEffect(() => {
    if (!box) return;
    const onKey = (e) => {
      if (e.key === 'Escape') setBox(false);
      if (e.key === 'ArrowRight') step(1);
      if (e.key === 'ArrowLeft') step(-1);
    };
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => { document.removeEventListener('keydown', onKey); document.body.style.overflow = ''; };
  }, [box, imgs.length]);

  const resetZoom = () => { setScale(1); setPos({ x: 0, y: 0 }); };
  const open = () => { resetZoom(); setDragX(0); setBox(true); };
  const step = (d) => { setI(x => (x + d + imgs.length) % imgs.length); resetZoom(); setDragX(0); };

  const onTouchStart = (e) => {
    const s = g.current;
    s.moved = false;
    if (e.touches.length === 2) {
      s.mode = 'pinch'; s.pinch0 = dist(e.touches); s.scale0 = scale; s.pos0 = pos;
      setGesturing(true);
    } else if (e.touches.length === 1) {
      s.x0 = e.touches[0].clientX; s.y0 = e.touches[0].clientY; s.pos0 = pos;
      s.mode = zoomed ? 'pan' : 'swipe';
      s.suppressClick = false;
    }
  };

  const onTouchMove = (e) => {
    const s = g.current;
    if (s.mode === 'pinch' && e.touches.length === 2) {
      const next = clamp(s.scale0 * (dist(e.touches) / (s.pinch0 || 1)), 1, 4);
      setScale(next);
      if (next <= 1.02) setPos({ x: 0, y: 0 });
      s.moved = true; s.suppressClick = true;
      setGesturing(true);
    } else if (s.mode === 'pan' && e.touches.length === 1) {
      const dx = e.touches[0].clientX - s.x0;
      const dy = e.touches[0].clientY - s.y0;
      if (Math.abs(dx) + Math.abs(dy) > 6) { s.moved = true; s.suppressClick = true; }
      const lim = 260 * (scale - 1);
      setPos({ x: clamp(s.pos0.x + dx, -lim, lim), y: clamp(s.pos0.y + dy, -lim, lim) });
      setGesturing(true);
    } else if (s.mode === 'swipe' && e.touches.length === 1) {
      const dx = e.touches[0].clientX - s.x0;
      const dy = e.touches[0].clientY - s.y0;
      if (Math.abs(dx) > 8) { s.moved = true; s.suppressClick = true; }
      if (Math.abs(dx) > Math.abs(dy)) setDragX(dx * 0.45);
      setGesturing(true);
    }
  };

  const onTouchEnd = (e) => {
    const s = g.current;
    setGesturing(false);
    if (s.mode === 'swipe' && e.changedTouches.length) {
      const dx = e.changedTouches[0].clientX - s.x0;
      const dy = e.changedTouches[0].clientY - s.y0;
      if (imgs.length > 1 && Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.2) {
        step(dx < 0 ? 1 : -1);
      } else if (!s.moved && e.changedTouches.length === 1 && e.touches.length === 0) {
        // Stationary tap: handle it here directly. Some browsers swallow the
        // synthesized click for the first tap after a swipe gesture.
        s.skipNextClick = true;
        setTimeout(() => { s.skipNextClick = false; }, 450);
        const t = e.changedTouches[0];
        const el = document.elementFromPoint(t.clientX, t.clientY);
        if (el?.closest('.lb-close')) setBox(false);
        else if (el?.closest('.lb-nav.prev')) step(-1);
        else if (el?.closest('.lb-nav.next')) step(1);
        else if (el?.tagName === 'IMG') { if (zoomed) resetZoom(); else { setScale(2.4); setPos({ x: 0, y: 0 }); } }
        else setBox(false);
      }
      setDragX(0);
    }
    if (s.mode === 'pan' && !s.moved && e.touches.length === 0) {
      s.skipNextClick = true;
      setTimeout(() => { s.skipNextClick = false; }, 450);
      resetZoom();
    }
    if (s.mode === 'pinch' && scale <= 1.02) resetZoom();
    if (s.mode === 'pan' && scale <= 1.02) resetZoom();
    s.mode = null;
  };

  const onClickCapture = (e) => {
    if (g.current.skipNextClick) {
      g.current.skipNextClick = false;
      e.preventDefault();
      e.stopPropagation();
    }
  };

  const onImgClick = () => {
    const s = g.current;
    if (s.suppressClick) { s.suppressClick = false; return; }
    if (zoomed) resetZoom();
    else { setScale(2.4); setPos({ x: 0, y: 0 }); }
  };

  const imgStyle = {
    transform: zoomed
      ? `translate(${pos.x}px, ${pos.y}px) scale(${scale})`
      : dragX ? `translateX(${dragX}px)` : undefined,
    transition: gesturing ? 'none' : 'transform .22s cubic-bezier(.22,1,.36,1)',
    cursor: zoomed ? 'zoom-out' : 'zoom-in',
  };

  return (
    <div className="pd-gallery">
      <div className="pd-main-img" onClick={open} role="button" tabIndex={0} aria-label="Open full-size photo"
        onKeyDown={e => e.key === 'Enter' && open()}>
        <Img key={i} src={imgs[i]} alt={name} width={900} height={900} sizes="(max-width: 720px) 100vw, 46vw" priority />
        <span className="zoom-hint"><Icon name="search" size={14} /> Tap to zoom</span>
      </div>
      {imgs.length > 1 && (
        <div className="pd-thumbs">
          {imgs.map((src, idx) => (
            <button key={idx} className={idx === i ? 'on' : ''} onClick={() => setI(idx)} aria-label={'Photo ' + (idx + 1)}>
              <Img src={src} alt={name + ' photo ' + (idx + 1)} width={120} height={120} sizes="70px" />
            </button>
          ))}
        </div>
      )}
      {box && createPortal(
        <div className="lightbox" onClick={() => setBox(false)} onClickCapture={onClickCapture}
          onTouchStart={onTouchStart} onTouchMove={onTouchMove} onTouchEnd={onTouchEnd}>
          <button className="lb-close" aria-label="Close" onClick={() => setBox(false)}><Icon name="close" size={22} /></button>
          {imgs.length > 1 && !zoomed && (
            <button className="lb-nav prev" aria-label="Previous photo" onClick={e => { e.stopPropagation(); step(-1); }}>
              <Icon name="arrowRight" size={20} style={{ transform: 'rotate(180deg)' }} />
            </button>
          )}
          <div className="lb-stage" onClick={e => e.stopPropagation()}>
            <img src={imgs[i]} alt={name} draggable={false} style={imgStyle} onClick={onImgClick} />
          </div>
          {imgs.length > 1 && !zoomed && (
            <button className="lb-nav next" aria-label="Next photo" onClick={e => { e.stopPropagation(); step(1); }}>
              <Icon name="arrowRight" size={20} />
            </button>
          )}
          <span className="lb-count">
            {imgs.length > 1 ? `${i + 1} / ${imgs.length} · ` : ''}
            {zoomed ? 'Pinch or tap to fit · drag to pan' : imgs.length > 1 ? 'Swipe for next · tap or pinch to zoom' : 'Tap or pinch to zoom'}
          </span>
        </div>,
        document.body
      )}
    </div>
  );
}