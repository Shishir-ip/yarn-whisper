'use client';
import { useState } from 'react';

export default function Gallery({ images, name }) {
  const imgs = images?.length ? images : ['/logo.jpg'];
  const [i, setI] = useState(0);
  return (
    <div className="pd-gallery">
      <div className="pd-main-img"><img key={i} src={imgs[i]} alt={name} /></div>
      {imgs.length > 1 && (
        <div className="pd-thumbs">
          {imgs.map((src, idx) => (
            <button key={idx} className={idx === i ? 'on' : ''} onClick={() => setI(idx)}>
              <img src={src} alt={name + ' photo ' + (idx + 1)} />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}