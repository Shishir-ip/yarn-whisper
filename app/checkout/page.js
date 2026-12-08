'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useCart } from '@/components/CartContext';
import { effectivePrice, tk } from '@/lib/utils';
import { CrochetFlower } from '@/components/YarnDecor';
import { Icon } from '@/components/Icons';
import Empty from '@/components/Empty';
import CountUp from '@/components/CountUp';

export default function CheckoutPage() {
  const { items, subtotal, total, savings, clear, loaded } = useCart();
  const [form, setForm] = useState({ name: '', phone: '', address: '', note: '' });
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(null);
  const [serverErr, setServerErr] = useState('');
  const [couponInput, setCouponInput] = useState('');
  const [coupon, setCoupon] = useState(null); // { code, percent }
  const [couponErr, setCouponErr] = useState('');
  const [couponBusy, setCouponBusy] = useState(false);
  const [delivered, setDelivered] = useState(0);

  useEffect(() => {
    fetch('/api/stats').then(r => r.ok ? r.json() : null).then(d => d && setDelivered(d.delivered || 0)).catch(() => {});
  }, []);

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));
  const couponDiscount = coupon ? Math.round(total * coupon.percent / 100) : 0;
  const grandTotal = Math.max(0, total - couponDiscount);

  const applyCoupon = async () => {
    const code = couponInput.trim();
    if (!code) return;
    setCouponBusy(true); setCouponErr('');
    try {
      const res = await fetch('/api/coupons/validate', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code, subtotal: total }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) throw new Error(data.error || 'Invalid coupon');
      setCoupon({ code: data.code, percent: Number(data.percent_off) });
    } catch (e) { setCoupon(null); setCouponErr(e.message); }
    finally { setCouponBusy(false); }
  };

  const submit = async (e) => {
    e.preventDefault();
    const errs = {};
    if (form.name.trim().length < 2) errs.name = 'Please enter your full name';
    if (!/^(\+?88)?01[3-9]\d{8}$/.test(form.phone.replace(/[\s-]/g, ''))) errs.phone = 'Enter a valid Bangladeshi number (e.g. 01XXXXXXXXX)';
    if (form.address.trim().length < 10) errs.address = 'Please enter your full delivery address';
    setErrors(errs);
    if (Object.keys(errs).length) return;
    setBusy(true); setServerErr('');
    try {
      const res = await fetch('/api/orders', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customer_name: form.name.trim(), phone: form.phone.trim(),
          address: form.address.trim(), note: form.note.trim(),
          coupon_code: coupon?.code || '',
          items: items.map(i => ({ id: i.id, qty: i.qty, variants: i.variants })),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Something went wrong');
      try {
        const prev = JSON.parse(localStorage.getItem('yw_recent_orders') || '[]');
        const entry = {
          number: data.order_number, date: new Date().toISOString(), total: grandTotal,
          name: form.name.trim(),
          items: items.map(i => ({ name: i.name, qty: i.qty, variants: i.variants })),
        };
        localStorage.setItem('yw_recent_orders', JSON.stringify([entry, ...prev.filter(x => x.number !== entry.number)].slice(0, 10)));
      } catch {}
      setDone(data.order_number);
      clear();
    } catch (err) {
      setServerErr(err.message);
    } finally { setBusy(false); }
  };

  if (!loaded) return <div className="section container" />;

  if (done) return (
    <div className="modal-back" style={{ position: 'fixed' }}>
      <div className="modal">
        <div className="confetti" aria-hidden="true">
          {Array.from({ length: 14 }).map((_, k) => (
            <span key={k} style={{ left: (k * 7.2 + 2) + '%', animationDelay: (k * 0.22) + 's', animationDuration: (2.8 + (k % 5) * 0.5) + 's' }} />
          ))}
        </div>
        <span className="big"><Icon name="yarn" size={44} strokeWidth={1.2} /></span>
        <h2>Order Placed!</h2>
        <p style={{ color: '#6d4c35' }}>
          Thank you for choosing handmade. <strong>We will contact you soon</strong> on your
          phone number to confirm your order and delivery.
        </p>
        <div className="order-num">{done}</div>
        <p style={{ fontSize: '.85rem', color: '#97765c' }}>
          Saved on this device — find it anytime under <strong>Track Order → Your Recent Orders</strong>.
        </p>
        <div style={{ display: 'grid', gap: 10, marginTop: 18 }}>
          <Link href={'/track?number=' + done} className="btn">Track My Order</Link>
          <Link href="/shop" className="btn btn-ghost btn-sm">Continue Shopping</Link>
        </div>
      </div>
    </div>
  );

  if (items.length === 0) return (
    <div className="section container">
      <Empty icon="basket" title="Nothing to check out">Your basket is empty — add something lovely first.</Empty>
      <div style={{ textAlign: 'center' }}><Link href="/shop" className="btn">Go to Shop</Link></div>
    </div>
  );

  return (
    <div className="page-enter section" style={{ overflow: 'hidden' }}>
      <CrochetFlower className="float-a" size={70} style={{ top: 30, right: '3%' }} />
      <div className="container">
        <div className="section-head">
          <span className="script">almost yours</span>
          <h2>Checkout</h2>
          <p>No account needed — just tell us where to send your handmade piece.</p>
        </div>
        <div className="two-col">
          <form onSubmit={submit} className="adm-form" style={{ marginBottom: 0 }}>
            <h3>Delivery Details</h3>
            <div className="field">
              <label>Full Name *</label>
              <input value={form.name} onChange={e => set('name', e.target.value)} placeholder="Your name" />
              {errors.name && <div className="err">{errors.name}</div>}
            </div>
            <div className="field">
              <label>Phone Number *</label>
              <input value={form.phone} onChange={e => set('phone', e.target.value)} placeholder="01XXXXXXXXX" inputMode="tel" />
              {errors.phone && <div className="err">{errors.phone}</div>}
              <div className="hint">We'll call or message this number to confirm your order.</div>
            </div>
            <div className="field">
              <label>Full Delivery Address *</label>
              <textarea value={form.address} onChange={e => set('address', e.target.value)} placeholder="House, road, area, city, district" />
              {errors.address && <div className="err">{errors.address}</div>}
            </div>
            <div className="field">
              <label>Order Note (optional)</label>
              <textarea value={form.note} onChange={e => set('note', e.target.value)} placeholder="Custom colours, gift message, anything we should know…" style={{ minHeight: 70 }} />
            </div>
            {serverErr && <div className="err" style={{ marginBottom: 12 }}>{serverErr}</div>}
            <button className="btn btn-block" disabled={busy}>
              {busy ? 'Placing your order…' : 'Place Order'}
            </button>
            <p style={{ fontSize: '.82rem', color: '#97765c', marginTop: 12, textAlign: 'center' }}>
              Payment & delivery are arranged when we contact you. No online payment needed.
            </p>
            <div className="trust-line">
              <Icon name="yarn" size={15} />
              Handmade in Bangladesh{delivered > 0 ? <> · <strong><CountUp value={delivered} /></strong> order{delivered === 1 ? '' : 's'} delivered with love</> : ''}
            </div>
          </form>
          <div className="summary">
            <h3>Your Items</h3>
            {items.map(i => (
              <div className="summary-row" key={i.key}>
                <span style={{ maxWidth: '70%' }}>{i.name}{Object.keys(i.variants || {}).length ? ' (' + Object.values(i.variants).join(', ') + ')' : ''} × {i.qty}</span>
                <span>{tk(effectivePrice(i) * i.qty)}</span>
              </div>
            ))}
            <div className="summary-row" style={{ borderTop: '1px dashed var(--line)', marginTop: 8, paddingTop: 12 }}><span>Subtotal</span><span>{tk(subtotal)}</span></div>
            {savings > 0 && <div className="summary-row" style={{ color: 'var(--green)' }}><span>You save</span><span>−{tk(savings)}</span></div>}
            <div className="coupon-row">
              {coupon ? (
                <div className="coupon-applied">
                  <span><Icon name="tag" size={15} /> <strong>{coupon.code}</strong> applied — {coupon.percent}% off</span>
                  <button type="button" onClick={() => { setCoupon(null); setCouponInput(''); setCouponErr(''); }}>Remove</button>
                </div>
              ) : (
                <>
                  <div className="coupon-input">
                    <input value={couponInput} onChange={e => setCouponInput(e.target.value.toUpperCase())} placeholder="Coupon code (optional)" onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); applyCoupon(); } }} />
                    <button type="button" className="btn btn-outline btn-sm" onClick={applyCoupon} disabled={couponBusy || !couponInput.trim()}>{couponBusy ? '…' : 'Apply'}</button>
                  </div>
                  {couponErr && <div className="err">{couponErr}</div>}
                </>
              )}
            </div>
            {couponDiscount > 0 && <div className="summary-row" style={{ color: 'var(--green)' }}><span>Coupon {coupon.code}</span><span>−{tk(couponDiscount)}</span></div>}
            <div className="summary-row total"><span>Total</span><span>{tk(grandTotal)}</span></div>
          </div>
        </div>
      </div>
    </div>
  );
}