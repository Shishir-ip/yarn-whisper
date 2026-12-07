import { sb } from './supabase';

// Validates a coupon against a subtotal. Returns { ok, coupon, discount } or { ok:false, error }.
export async function validateCoupon(code, subtotal) {
  const s = sb();
  if (!s) return { ok: false, error: 'Shop is being set up — try again shortly' };
  const clean = String(code || '').trim().toUpperCase();
  if (!clean) return { ok: false, error: 'Enter a coupon code' };
  const { data: c } = await s.from('coupons').select('*').eq('code', clean).maybeSingle();
  if (!c || !c.active) return { ok: false, error: 'This coupon code is not valid' };
  if (c.usage_limit !== null && c.used_count >= c.usage_limit) return { ok: false, error: 'This coupon has reached its usage limit' };
  if (Number(subtotal) < Number(c.min_order)) return { ok: false, error: `This coupon needs a minimum order of ৳${Number(c.min_order).toLocaleString('en-IN')}` };
  const discount = Math.round(Number(subtotal) * Number(c.percent_off) / 100);
  return { ok: true, coupon: c, discount };
}