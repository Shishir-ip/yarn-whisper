export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://yarn-whisper.vercel.app';

export const STATUSES = ['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled'];

export const STATUS_META = {
  pending:    { label: 'Order Placed',  icon: '🧶', iconName: 'yarn',   desc: 'We received your order and will contact you soon.' },
  confirmed:  { label: 'Confirmed',     icon: '✅', iconName: 'check',  desc: 'Your order is confirmed by our team.' },
  processing: { label: 'Crafting',      icon: '🪡', iconName: 'needle', desc: 'Your piece is being lovingly handmade.' },
  shipped:    { label: 'Shipped',       icon: '🚚', iconName: 'truck',  desc: 'Your order is on its way to you.' },
  delivered:  { label: 'Delivered',     icon: '📦', iconName: 'box',    desc: 'Delivered. We hope you love it.' },
  cancelled:  { label: 'Cancelled',     icon: '✖️', iconName: 'close',  desc: 'This order was cancelled.' },
};

export function effectivePrice(p) {
  const d = Number(p.discount_percent) || 0;
  return Math.round(Number(p.price) * (1 - d / 100));
}

// Per-option price override. A variant group may carry `prices: { optionLabel: number }`.
// Returns the raw override price for the current selection, or null when none applies.
export function variantPrice(product, selected = {}) {
  for (const v of product?.variants || []) {
    const chosen = selected?.[v.name];
    const p = v.prices && chosen != null ? Number(v.prices[chosen]) : NaN;
    if (Number.isFinite(p) && p > 0) return p;
  }
  return null;
}

// Unit price for a product with a variant selection (discount still applies).
export function selectionPrice(product, selected = {}) {
  const base = variantPrice(product, selected) ?? Number(product.price);
  const d = Number(product.discount_percent) || 0;
  return Math.round(base * (1 - d / 100));
}

export function tk(n) { return '৳' + Number(n).toLocaleString('en-IN'); }

export function orderNumber() {
  const chars = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
  let s = '';
  for (let i = 0; i < 6; i++) s += chars[Math.floor(Math.random() * chars.length)];
  return 'YW-' + s;
}

// Banner/campaign scheduling: live only inside the optional start/end window.
export function isScheduledLive(row, now = Date.now()) {
  if (!row) return false;
  if (row.starts_at && new Date(row.starts_at).getTime() > now) return false;
  if (row.ends_at && new Date(row.ends_at).getTime() < now) return false;
  return true;
}

export function slugify(s) {
  return String(s).toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'item';
}