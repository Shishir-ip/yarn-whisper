import Link from 'next/link';
import { effectivePrice, tk } from '@/lib/utils';
import QuickAdd from './QuickAdd';

export default function ProductCard({ product }) {
  const p = product;
  const price = effectivePrice(p);
  const hasDiscount = Number(p.discount_percent) > 0;
  return (
    <div className="pcard">
      <Link href={'/product/' + p.slug} className="pcard-img">
        {hasDiscount && <span className="pcard-badge">-{p.discount_percent}%</span>}
        <img src={p.images?.[0] || '/logo.jpg'} alt={p.name} loading="lazy" />
      </Link>
      <div className="pcard-body">
        <span className="pcard-cat">{p.category || 'Handmade'}</span>
        <Link href={'/product/' + p.slug} className="pcard-name">{p.name}</Link>
        <div className="pcard-price">
          <span className="price-now">{tk(price)}</span>
          {hasDiscount && <span className="price-was">{tk(p.price)}</span>}
        </div>
        <div className="pcard-cta">
          <QuickAdd product={p} />
          <Link href={'/product/' + p.slug} className="btn btn-ghost btn-sm">Details</Link>
        </div>
      </div>
    </div>
  );
}