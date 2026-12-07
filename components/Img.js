import Image from 'next/image';

// Optimizes local + Supabase-hosted images via next/image; arbitrary external
// links (pasted in admin) fall back to a plain <img> so they never break.
const HOSTS = ['ddcrcjsjszkbcdyjglrg.supabase.co'];

export default function Img({ src, alt = '', width = 600, height = 600, sizes, priority, className, style, onClick }) {
  const ok = src && (src.startsWith('/') || HOSTS.some(h => src.includes(h)));
  if (!ok) return <img src={src} alt={alt} className={className} style={style} loading="lazy" onClick={onClick} />;
  return (
    <Image
      src={src} alt={alt} width={width} height={height} sizes={sizes}
      priority={priority} className={className} style={style} onClick={onClick}
    />
  );
}