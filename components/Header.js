'use client';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useState } from 'react';
import { useCart } from './CartContext';
import { useWishlist } from './Wishlist';
import { Icon } from './Icons';
import Img from './Img';

const LINKS = [
  ['/', 'Home'], ['/shop', 'Shop'], ['/campaigns', 'Campaigns'],
  ['/track', 'Track order'], ['/about', 'About'], ['/contact', 'Contact'],
];

export default function Header({ announcement }) {
  const path = usePathname();
  const router = useRouter();
  const { count } = useCart();
  const { count: wishCount } = useWishlist();
  const [open, setOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [q, setQ] = useState('');
  if (path.startsWith('/admin')) return null;
  const active = href => href === '/' ? path === '/' : path.startsWith(href);

  const submit = (e) => {
    e.preventDefault();
    const v = q.trim();
    setOpen(false); setSearchOpen(false);
    router.push(v ? '/shop?q=' + encodeURIComponent(v) : '/shop');
  };

  return (
    <>
      {announcement ? <div className="announce">{announcement}</div> : null}
      <header className="header">
        <div className="container header-in">
          <Link href="/" className="brand">
            <Img src="/logo.jpg" alt="Yarn Whisper logo" width={44} height={44} />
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
          <form className="header-search" onSubmit={submit} role="search">
            <Icon name="search" size={16} />
            <input type="search" placeholder="Search" value={q} onChange={e => setQ(e.target.value)} aria-label="Search products" />
          </form>
          <button className="search-toggle" onClick={() => setSearchOpen(o => !o)} aria-label="Search" aria-expanded={searchOpen}>
            <Icon name={searchOpen ? 'close' : 'search'} size={20} />
          </button>
          <Link href="/wishlist" className="cart-btn wish-link" aria-label="Wishlist">
            <Icon name="heart" size={20} />
            {wishCount > 0 && <span className="cart-count" key={wishCount}>{wishCount}</span>}
          </Link>
          <Link href="/cart" className="cart-btn" aria-label="Cart">
            <Icon name="basket" size={20} />
            {count > 0 && <span className="cart-count" key={count}>{count}</span>}
          </Link>
          <button className="burger" onClick={() => setOpen(o => !o)} aria-label="Menu" aria-expanded={open}>
            <Icon name={open ? 'close' : 'menu'} size={22} />
          </button>
        </div>
        {searchOpen && (
          <form className="mobile-search container" onSubmit={submit} role="search">
            <input autoFocus type="search" placeholder="Search" value={q} onChange={e => setQ(e.target.value)} aria-label="Search products" />
            <button className="btn btn-sm" type="submit">Search</button>
          </form>
        )}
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