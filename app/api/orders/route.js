import { NextResponse } from 'next/server';
import { sb } from '@/lib/supabase';
import { orderNumber, variantPrice } from '@/lib/utils';
import { notifyNewOrder } from '@/lib/telegram';
import { validateCoupon } from '@/lib/coupons';
import { rateLimit, tooMany } from '@/lib/ratelimit';

export async function POST(req) {
  if (!rateLimit(req, 'orders', 5, 10 * 60 * 1000)) return tooMany('Too many orders from this connection — please wait a few minutes.');
  const s = sb();
  if (!s) return NextResponse.json({ error: 'The shop is being set up — please try again shortly.' }, { status: 503 });

  let body;
  try { body = await req.json(); } catch { return NextResponse.json({ error: 'Invalid request' }, { status: 400 }); }

  const name = String(body.customer_name || '').trim();
  const phone = String(body.phone || '').trim();
  const address = String(body.address || '').trim();
  const note = String(body.note || '').trim().slice(0, 500);
  const rawItems = Array.isArray(body.items) ? body.items.slice(0, 50) : [];

  if (name.length < 2) return NextResponse.json({ error: 'Please enter your name' }, { status: 400 });
  if (!/^(\+?88)?01[3-9]\d{8}$/.test(phone.replace(/[\s-]/g, ''))) return NextResponse.json({ error: 'Please enter a valid phone number' }, { status: 400 });
  if (address.length < 10) return NextResponse.json({ error: 'Please enter your full address' }, { status: 400 });
  if (!rawItems.length) return NextResponse.json({ error: 'Your cart is empty' }, { status: 400 });

  const ids = [...new Set(rawItems.map(i => i.id))];
  const { data: products, error } = await s.from('products').select('*').in('id', ids).eq('active', true);
  if (error) return NextResponse.json({ error: 'Could not verify products' }, { status: 500 });

  const items = [];
  let subtotal = 0, total = 0;
  for (const ri of rawItems) {
    const p = products.find(x => x.id === ri.id);
    if (!p) return NextResponse.json({ error: 'A product in your cart is no longer available. Please refresh your cart.' }, { status: 400 });
    const qty = Math.max(1, Math.min(99, parseInt(ri.qty) || 1));
    const variants = {};
    for (const v of p.variants || []) {
      const chosen = ri.variants?.[v.name];
      if (chosen && (v.options || []).includes(chosen)) variants[v.name] = chosen;
      else if ((v.options || []).length) variants[v.name] = v.options[0];
    }
    const base = variantPrice(p, variants) ?? Number(p.price);
    const d = Number(p.discount_percent) || 0;
    const price = Math.round(base * (1 - d / 100));
    items.push({ product_id: p.id, name: p.name, image: p.images?.[0] || '', price, original_price: base, qty, variants });
    subtotal += base * qty;
    total += price * qty;
  }

  let couponCode = '', couponDiscount = 0;
  if (body.coupon_code) {
    const r = await validateCoupon(body.coupon_code, total);
    if (!r.ok) return NextResponse.json({ error: r.error }, { status: 400 });
    couponCode = r.coupon.code;
    couponDiscount = r.discount;
    total -= couponDiscount;
  }

  const order = {
    order_number: orderNumber(), customer_name: name.slice(0, 120), phone: phone.slice(0, 20),
    address: address.slice(0, 600), note, items, subtotal, savings: subtotal - total,
    coupon_code: couponCode, coupon_discount: couponDiscount, total, status: 'pending',
  };
  const { data: inserted, error: insErr } = await s.from('orders').insert(order).select().single();
  if (insErr) return NextResponse.json({ error: 'Could not place order. Please try again.' }, { status: 500 });

  if (couponCode) {
    try {
      const { data: c } = await s.from('coupons').select('used_count').eq('code', couponCode).maybeSingle();
      if (c) await s.from('coupons').update({ used_count: c.used_count + 1 }).eq('code', couponCode);
    } catch (e) { console.error('coupon count failed', e.message); }
  }

  try { await notifyNewOrder(inserted); } catch (e) { console.error('telegram notify failed', e.message); }

  return NextResponse.json({ ok: true, order_number: inserted.order_number });
}