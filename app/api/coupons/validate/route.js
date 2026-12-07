import { NextResponse } from 'next/server';
import { validateCoupon } from '@/lib/coupons';

export async function POST(req) {
  const body = await req.json().catch(() => ({}));
  const r = await validateCoupon(body.code, Number(body.subtotal) || 0);
  if (!r.ok) return NextResponse.json({ error: r.error }, { status: 400 });
  return NextResponse.json({ ok: true, code: r.coupon.code, percent_off: r.coupon.percent_off, discount: r.discount });
}