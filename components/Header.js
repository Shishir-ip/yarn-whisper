'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import { useCart } from './CartContext';

const LINKS = [
  ['/', 'Home'], ['/shop', 'Shop'], ['/campaigns', 'Campaigns'],
  ['/track', 'Track Order'], ['/about', 'About'], ['/contact', 'Contact'],
];

export default function Header({ announcement }) {
  const path = usePathname();
  const { count } = useCart();
  const [open, setOpen] = useState(false);
  if (path.startsWith('/admin')) return null;
  const active = href => href === '/' ? path === '/' : path.startsWith(href);
  return (
    <>
      {announcement ? <div className="announce">{announcement}</div> : null}
      <header className="header">
        <div className="container header-in">
          <Link href="/" className="brand">
            <img src="/logo.jpg" alt="Yarn Whisper logo" />
            <span>
              <span className="brand-name">Yarn Whisper</span>
              <span className="brand-tag">Bespoke Crochet Artistry</span>
            </span>
          </Link>
          <nav className="nav">
            {LINKS.map(([href, label]) => (
              <Link key={href} href={href} className={active(href) ? 'active' : ''}>{label}</Link>
            ))}
          </nav>
          <Link href="/cart" className="cart-btn" aria-label="Cart">
            🧺
            {count > 0 && <span className="cart-count" key={count}>{count}</span>}
          </Link>
          <button className="burger" onClick={() => setOpen(o => !o)} aria-label="Menu">
            {open ? '✕' : '☰'}
          </button>
        </div>
        <nav className={'mobile-nav' + (open ? ' open' : '')}>
          {LINKS.map(([href, label]) => (
            <Link key={href} href={href} className={active(href) ? 'active' : ''} onClick={() => setOpen(false)}>
              {label}
            </Link>
          ))}
        </nav>
      </header>
    </>
  );
}