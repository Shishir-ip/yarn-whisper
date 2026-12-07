'use client';
import Link from 'next/link';
import { useCart } from '@/components/CartContext';
import { effectivePrice, tk } from '@/lib/utils';
import { YarnBall } from '@/components/YarnDecor';
import Empty from '@/components/Empty';
import Img from '@/components/Img';

export default function CartPage() {
  const { items, removeItem, setQty, subtotal, total, savings, loaded } = useCart();

  if (!loaded) return <div className="section container" />;
  return (
    <div className="page-enter section" style={{ overflow: 'hidden' }}>
      <YarnBall className="float-a" size={70} style={{ top: 30, right: '3%' }} />
      <div className="container">
        <div className="section-head">
          <span className="script">your basket</span>
          <h2>Shopping Cart</h2>
        </div>
        {items.length === 0 ? (
          <div>
            <Empty icon="basket" title="Your basket is empty">
              Fill it with something handmade and lovely.
            </Empty>
            <div style={{ textAlign: 'center' }}>
              <Link href="/shop" className="btn">Browse the shop</Link>
            </div>
          </div>
        ) : (
          <div className="two-col">
            <div className="cart-list">
              {items.map(i => (
                <div className="cart-item" key={i.key}>
                  <Link href={'/product/' + i.slug}><Img src={i.image} alt={i.name} width={160} height={160} sizes="90px" /></Link>
                  <div>
                    <h3><Link href={'/product/' + i.slug}>{i.name}</Link></h3>
                    {Object.keys(i.variants || {}).length > 0 && (
                      <div className="vars">{Object.entries(i.variants).map(([k, v]) => `${k}: ${v}`).join(' · ')}</div>
                    )}
                    <div style={{ fontWeight: 800, color: 'var(--brown)', marginTop: 4 }}>
                      {tk(effectivePrice(i))}
                      {i.discount_percent > 0 && <span className="price-was" style={{ marginLeft: 8 }}>{tk(i.price)}</span>}
                    </div>
                    <button className="rm" onClick={() => removeItem(i.key)}>Remove</button>
                  </div>
                  <div className="right">
                    <div className="qty">
                      <button onClick={() => setQty(i.key, i.qty - 1)}>−</button>
                      <span>{i.qty}</span>
                      <button onClick={() => setQty(i.key, i.qty + 1)}>+</button>
                    </div>
                    <strong>{tk(effectivePrice(i) * i.qty)}</strong>
                  </div>
                </div>
              ))}
            </div>
            <div className="summary">
              <h3>Order Summary</h3>
              <div className="summary-row"><span>Subtotal</span><span>{tk(subtotal)}</span></div>
              {savings > 0 && <div className="summary-row" style={{ color: 'var(--green)' }}><span>Discounts</span><span>−{tk(savings)}</span></div>}
              <div className="summary-row"><span>Delivery</span><span style={{ fontSize: '.85rem' }}>Confirmed by phone</span></div>
              <div className="summary-row total"><span>Total</span><span>{tk(total)}</span></div>
              <Link href="/checkout" className="btn btn-block" style={{ marginTop: 18 }}>Proceed to checkout</Link>
              <Link href="/shop" className="btn btn-ghost btn-block btn-sm" style={{ marginTop: 10 }}>Continue shopping</Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}