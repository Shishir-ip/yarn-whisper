import Link from 'next/link';
import { effectivePrice, tk } from '@/lib/utils';
import QuickAdd from './QuickAdd';
import Img from './Img';
import { WishButton } from './Wishlist';
import { QuickViewButton } from './QuickView';

export default function ProductCard({ product }) {
  const p = product;
  const price = effectivePrice(p);
  const hasDiscount = Number(p.discount_percent) > 0;
  const lowStock = p.stock !== null && p.stock !== undefined && Number(p.stock) > 0 && Number(p.stock) <= 3;
  return (
    <div className="pcard">
      <Link href={'/product/' + p.slug} className="pcard-img">
        {hasDiscount && <span className="pcard-badge">-{p.discount_percent}%</span>}
        {lowStock && <span className="pcard-badge stock">Only {p.stock} left</span>}
        <Img src={p.images?.[0] || '/logo.jpg'} alt={p.name} width={600} height={600} sizes="(max-width: 720px) 50vw, 25vw" />
        {p.images?.[1] && <Img src={p.images[1]} alt="" width={600} height={600} sizes="(max-width: 720px) 50vw, 25vw" className="img-alt" />}
        <QuickViewButton product={p} />
      </Link>
      <WishButton product={p} className="on-card" />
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