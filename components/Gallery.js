'use client';
import { useState, useEffect } from 'react';
import Img from './Img';
import { Icon } from './Icons';

export default function Gallery({ images, name }) {
  const imgs = images?.length ? images : ['/logo.jpg'];
  const [i, setI] = useState(0);
  const [box, setBox] = useState(false);
  const [zoom, setZoom] = useState(false);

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
      {box && (
        <div className="lightbox" onClick={() => setBox(false)}>
          <button className="lb-close" aria-label="Close" onClick={() => setBox(false)}><Icon name="close" size={22} /></button>
          {imgs.length > 1 && (
            <button className="lb-nav prev" aria-label="Previous photo" onClick={e => { e.stopPropagation(); step(-1); }}>
              <Icon name="arrowRight" size={20} style={{ transform: 'rotate(180deg)' }} />
            </button>
          )}
          <img
            src={imgs[i]} alt={name}
            className={zoom ? 'zoomed' : ''}
            onClick={e => { e.stopPropagation(); setZoom(z => !z); }}
          />
          {imgs.length > 1 && (
            <button className="lb-nav next" aria-label="Next photo" onClick={e => { e.stopPropagation(); step(1); }}>
              <Icon name="arrowRight" size={20} />
            </button>
          )}
        </div>
      )}
    </div>
  );
}