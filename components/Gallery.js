'use client';
import { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import Img from './Img';
import { Icon } from './Icons';

export default function Gallery({ images, name }) {
  const imgs = images?.length ? images : ['/logo.jpg'];
  const [i, setI] = useState(0);
  const [box, setBox] = useState(false);
  const [zoom, setZoom] = useState(false);
  const touchX = useRef(null);

  useEffect(() => {
    if (!box) return;
    const onKey = (e) => {
      if (e.key === 'Escape') setBox(false);
      if (e.key === 'ArrowRight') { setI(x => (x + 1) % imgs.length); setZoom(false); }
      if (e.key === 'ArrowLeft') { setI(x => (x + imgs.length - 1) % imgs.length); setZoom(false); }
    };
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => { document.removeEventListener('keydown', onKey); document.body.style.overflow = ''; };
  }, [box, imgs.length]);

  const open = () => { setBox(true); setZoom(false); };
  const step = (d) => { setI(x => (x + d + imgs.length) % imgs.length); setZoom(false); };

  const onTouchStart = (e) => { touchX.current = e.touches[0].clientX; };
  const onTouchEnd = (e) => {
    if (zoom || touchX.current == null || imgs.length < 2) return;
    const dx = e.changedTouches[0].clientX - touchX.current;
    if (Math.abs(dx) > 48) step(dx < 0 ? 1 : -1);
    touchX.current = null;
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
        <div className={'lightbox' + (zoom ? ' zoom-mode' : '')} onClick={() => setBox(false)}
          onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}>
          <button className="lb-close" aria-label="Close" onClick={() => setBox(false)}><Icon name="close" size={22} /></button>
          {imgs.length > 1 && !zoom && (
            <button className="lb-nav prev" aria-label="Previous photo" onClick={e => { e.stopPropagation(); step(-1); }}>
              <Icon name="arrowRight" size={20} style={{ transform: 'rotate(180deg)' }} />
            </button>
          )}
          <div className="lb-stage" onClick={e => e.stopPropagation()}>
            <img
              src={imgs[i]} alt={name}
              className={zoom ? 'zoomed' : ''}
              draggable={false}
              onClick={() => setZoom(z => !z)}
            />
          </div>
          {imgs.length > 1 && !zoom && (
            <button className="lb-nav next" aria-label="Next photo" onClick={e => { e.stopPropagation(); step(1); }}>
              <Icon name="arrowRight" size={20} />
            </button>
          )}
          <span className="lb-count">
            {imgs.length > 1 ? `${i + 1} / ${imgs.length} · ` : ''}{zoom ? 'Tap to fit · drag to pan' : 'Tap photo to zoom'}
          </span>
        </div>,
        document.body
      )}
    </div>
  );
}
