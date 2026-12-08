'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import Img from './Img';

export default function Footer({ facebook, instagram, whatsapp, email, telegram, otherLabel, otherUrl }) {
  const path = usePathname();
  if (path.startsWith('/admin')) return null;
  return (
    <footer className="footer">
      <div className="footer-scallop" />
      <div className="container footer-in">
        <div>
          <div className="brand" style={{ marginBottom: 12 }}>
            <Img src="/logo.jpg" alt="Yarn Whisper" width={52} height={52} style={{ borderRadius: '50%' }} />
            <span>
              <span className="brand-name">Yarn Whisper</span>
              <span className="script" style={{ display: 'block' }}>Bespoke Crochet Artistry</span>
            </span>
          </div>
          <p style={{ fontSize: '.92rem', maxWidth: 300 }}>
            Every stitch tells a story. Handmade crochet flowers, clips, keychains and
            keepsakes — crafted with love in Bangladesh.
          </p>
        </div>
        <div>
          <h4>Explore</h4>
          <Link href="/shop">Shop All</Link>
          <Link href="/crochet-price-in-bangladesh">Crochet Price Guide</Link>
          <Link href="/crochet-flower-price-in-bangladesh">Flower Price Guide</Link>
          <Link href="/crochet-gifts-under-500-bangladesh">Gifts Under ৳500</Link>
          <Link href="/campaigns">Campaigns</Link>
          <Link href="/custom-order">Request a Custom Piece</Link>
          <Link href="/wishlist">Wishlist</Link>
          <Link href="/track">Track Your Order</Link>
          <Link href="/faq">FAQ & Policies</Link>
        </div>
        <div>
          <h4>Connect</h4>
          <Link href="/about">Our Story</Link>
          <Link href="/contact">Contact Us</Link>
          {facebook ? <a href={facebook} target="_blank" rel="noopener">Facebook Page</a> : null}
          {instagram ? <a href={instagram} target="_blank" rel="noopener">Instagram</a> : null}
          {whatsapp ? <a href={'https://wa.me/' + whatsapp.replace(/\D/g, '')} target="_blank" rel="noopener">WhatsApp</a> : null}
          {telegram ? <a href={telegram} target="_blank" rel="noopener">Telegram</a> : null}
          {email ? <a href={'mailto:' + email}>{email}</a> : null}
          {otherUrl ? <a href={otherUrl} target="_blank" rel="noopener">{otherLabel || 'More'}</a> : null}
        </div>
      </div>
      <div className="footer-bottom">
        © {new Date().getFullYear()} Yarn Whisper · Handmade with love, one stitch at a time
      </div>
    </footer>
  );
}