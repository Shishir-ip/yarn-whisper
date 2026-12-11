import { NextResponse } from 'next/server';
import { sb, getSettings, setSetting } from '@/lib/supabase';
import { isAdmin, adminPassword, sessionToken, ADMIN_COOKIE } from '@/lib/auth';
import { slugify, STATUSES, STATUS_META } from '@/lib/utils';
import { setupWebhook, sendTelegram, tgCall } from '@/lib/telegram';

const json = (d, status = 200) => NextResponse.json(d, { status: typeof status === 'object' ? status.status : status });
const SETTING_KEYS = ['announcement', 'facebook_url', 'instagram_url', 'whatsapp', 'contact_email', 'hero_title', 'hero_subtitle', 'delivery_note', 'telegram_bot_token', 'telegram_chat_id', 'testimonials', 'telegram_url', 'other_label', 'other_url', 'contact_hours'];
const REQUEST_STATUSES = ['new', 'contacted', 'completed', 'declined'];

// datetime-local values from admin (Bangladesh time) → ISO, or null.
const parseSchedule = v => {
  if (!v) return null;
  const d = new Date(String(v).includes('+') || String(v).endsWith('Z') ? v : v + '+06:00');
  return isNaN(d.getTime()) ? null : d.toISOString();
};

function cleanProduct(b) {
  return {
    name: String(b.name || '').trim().slice(0, 160),
    description: String(b.description || '').slice(0, 5000),
    price: Math.max(0, Number(b.price) || 0),
    discount_percent: Math.min(95, Math.max(0, parseInt(b.discount_percent) || 0)),
    images: (Array.isArray(b.images) ? b.images : []).filter(x => typeof x === 'string' && x).slice(0, 10),
    variants: (Array.isArray(b.variants) ? b.variants : [])
      .filter(v => v && v.name && Array.isArray(v.options))
      .slice(0, 6)
      .map(v => {
        const options = v.options.map(o => String(o).trim()).filter(Boolean).slice(0, 20);
        const prices = {};
        if (v.prices && typeof v.prices === 'object') {
          for (const o of options) {
            const n = Number(v.prices[o]);
            if (Number.isFinite(n) && n > 0) prices[o] = Math.round(n);
          }
        }
        return Object.keys(prices).length ? { name: String(v.name).trim(), options, prices } : { name: String(v.name).trim(), options };
      }),
    category: String(b.category || 'Other').trim().slice(0, 60),
    material: String(b.material || '').trim().slice(0, 200),
    size: String(b.size || '').trim().slice(0, 200),
    care: String(b.care || '').trim().slice(0, 1000),
    stock: b.stock === '' || b.stock === null || b.stock === undefined ? null : Math.max(0, parseInt(b.stock) || 0),
    active: b.active !== false,
    featured: !!b.featured,
  };
}

function cleanCoupon(b) {
  return {
    code: String(b.code || '').trim().toUpperCase().replace(/[^A-Z0-9_-]/g, '').slice(0, 30),
    percent_off: Math.min(95, Math.max(1, parseInt(b.percent_off) || 10)),
    min_order: Math.max(0, Number(b.min_order) || 0),
    usage_limit: b.usage_limit === '' || b.usage_limit === null || b.usage_limit === undefined ? null : Math.max(1, parseInt(b.usage_limit) || 1),
    active: b.active !== false,
  };
}

async function uniqueSlug(table, name, excludeId) {
  const s = sb();
  const base = slugify(name);
  let slug = base, n = 2;
  while (true) {
    const { data } = await s.from(table).select('id').eq('slug', slug).maybeSingle();
    if (!data || data.id === excludeId) return slug;
    slug = base + '-' + n++;
  }
}

export async function GET(req, { params }) {
  const path = (await params).path || [];
  const [resource, id] = path;
  if (resource === 'login') return json({ ok: true });
  if (!isAdmin(req)) return json({ error: 'Unauthorized' }, { status: 401 });
  const s = sb();
  if (resource === 'me') return json({ ok: true });
  if (!s) return json({ error: 'Database not connected yet. Add SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY env vars.' }, { status: 503 });

  if (resource === 'stats') {
    const [orders, products, campaigns] = await Promise.all([
      s.from('orders').select('*').order('created_at', { ascending: false }),
      s.from('products').select('id,active'),
      s.from('campaigns').select('id,active'),
    ]);
    const os = orders.data || [];
    const valid = os.filter(o => o.status !== 'cancelled');
    const byStatus = {};
    for (const st of STATUSES) byStatus[st] = os.filter(o => o.status === st).length;
    // Daily orders + revenue for the last 30 days (Asia/Dhaka)
    const days = [];
    const fmt = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Dhaka', year: 'numeric', month: '2-digit', day: '2-digit' });
    const now = Date.now();
    for (let i = 29; i >= 0; i--) {
      const key = fmt.format(new Date(now - i * 86400000));
      days.push({ day: key, orders: 0, revenue: 0 });
    }
    const byDay = Object.fromEntries(days.map(d => [d.day, d]));
    for (const o of valid) {
      const d = byDay[fmt.format(new Date(o.created_at))];
      if (d) { d.orders++; d.revenue += Number(o.total); }
    }
    return json({
      orders: os.length, revenue: valid.reduce((a, o) => a + Number(o.total), 0),
      pending: byStatus.pending, products: (products.data || []).length,
      activeCampaigns: (campaigns.data || []).filter(c => c.active).length,
      byStatus, recent: os.slice(0, 6), daily: days,
    });
  }
  if (resource === 'settings') return json(await getSettings());
  if (resource === 'export' && id === 'orders') {
    const { data, error } = await s.from('orders').select('*').order('created_at', { ascending: false });
    if (error) return json({ error: error.message }, { status: 500 });
    const esc = v => '"' + String(v ?? '').replace(/"/g, '""') + '"';
    const head = ['Order Number', 'Date', 'Customer', 'Phone', 'Address', 'Items', 'Subtotal', 'Coupon', 'Coupon Discount', 'Total', 'Status', 'Note'];
    const rows = (data || []).map(o => [
      o.order_number, new Date(o.created_at).toISOString(), o.customer_name, o.phone, o.address,
      (o.items || []).map(i => `${i.name}${i.variants && Object.keys(i.variants).length ? ' (' + Object.values(i.variants).join(', ') + ')' : ''} x${i.qty}`).join('; '),
      o.subtotal, o.coupon_code || '', o.coupon_discount || 0, o.total, o.status, o.note || '',
    ].map(esc).join(','));
    const csv = '\uFEFF' + head.map(esc).join(',') + '\n' + rows.join('\n');
    return new NextResponse(csv, {
      headers: {
        'Content-Type': 'text/csv; charset=utf-8',
        'Content-Disposition': `attachment; filename="yarn-whisper-orders-${new Date().toISOString().slice(0, 10)}.csv"`,
      },
    });
  }
  if (['products', 'banners', 'campaigns', 'orders', 'coupons', 'custom-requests'].includes(resource)) {
    const table = resource === 'custom-requests' ? 'custom_requests' : resource;
    const orderCol = resource === 'banners' ? 'sort_order' : 'created_at';
    const { data, error } = await s.from(table).select('*').order(orderCol, { ascending: resource === 'banners' });
    if (error) return json({ error: error.message }, { status: 500 });
    return json(data || []);
  }
  return json({ error: 'Not found' }, { status: 404 });
}

export async function POST(req, { params }) {
  const path = (await params).path || [];
  const [resource, sub] = path;

  if (resource === 'login') {
    const { password } = await req.json().catch(() => ({}));
    if (password !== adminPassword()) return json({ error: 'Wrong password' }, { status: 401 });
    const res = json({ ok: true });
    res.cookies.set(ADMIN_COOKIE, sessionToken(), { httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production', maxAge: 60 * 60 * 24 * 7, path: '/' });
    return res;
  }
  if (!isAdmin(req)) return json({ error: 'Unauthorized' }, { status: 401 });
  if (resource === 'logout') {
    const res = json({ ok: true });
    res.cookies.set(ADMIN_COOKIE, '', { maxAge: 0, path: '/' });
    return res;
  }
  const s = sb();
  if (!s) return json({ error: 'Database not connected' }, { status: 503 });

  if (resource === 'upload') {
    const form = await req.formData();
    const file = form.get('file');
    if (!file || typeof file === 'string') return json({ error: 'No file' }, { status: 400 });
    if (file.size > 6 * 1024 * 1024) return json({ error: 'Image must be under 6 MB' }, { status: 400 });
    const ext = (file.name.split('.').pop() || 'jpg').toLowerCase().replace(/[^a-z0-9]/g, '') || 'jpg';
    const name = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
    const buf = Buffer.from(await file.arrayBuffer());
    const { error } = await s.storage.from('product-images').upload(name, buf, { contentType: file.type || 'image/jpeg' });
    if (error) return json({ error: error.message }, { status: 500 });
    const { data } = s.storage.from('product-images').getPublicUrl(name);
    return json({ url: data.publicUrl });
  }

  if (resource === 'telegram' && sub === 'setup') {
    const b = await req.json().catch(() => ({}));
    const settings = await getSettings();
    const token = (b.token || settings.telegram_bot_token || '').trim();
    if (!token) return json({ error: 'Paste a bot token first' }, { status: 400 });
    if (b.token) await setSetting('telegram_bot_token', token);
    if (b.chat_id) await setSetting('telegram_chat_id', String(b.chat_id).trim());
    const proto = req.headers.get('x-forwarded-proto') || 'https';
    const host = req.headers.get('x-forwarded-host') || req.headers.get('host');
    const hook = await setupWebhook(token, `${proto}://${host}`);
    let test = null;
    const chatId = b.chat_id || settings.telegram_chat_id;
    if (chatId) test = await tgCall(token, 'sendMessage', { chat_id: chatId, text: '🧶 Yarn Whisper bot connected! You will receive order notifications here.' });
    return json({ ok: hook.ok, webhook: hook, test });
  }
  if (resource === 'telegram' && sub === 'test') {
    const r = await sendTelegram('🧶 Test message from Yarn Whisper admin — notifications are working!');
    return json(r);
  }

  const body = await req.json().catch(() => ({}));
  if (resource === 'products') {
    const p = cleanProduct(body);
    if (!p.name) return json({ error: 'Name is required' }, { status: 400 });
    p.slug = await uniqueSlug('products', body.slug || p.name);
    const { data, error } = await s.from('products').insert(p).select().single();
    if (error) return json({ error: error.message }, { status: 500 });
    return json(data);
  }
  if (resource === 'banners') {
    const row = {
      title: String(body.title || '').slice(0, 160), subtitle: String(body.subtitle || '').slice(0, 300),
      image_url: String(body.image_url || ''), link: String(body.link || '/shop'),
      active: body.active !== false, sort_order: parseInt(body.sort_order) || 0,
      starts_at: parseSchedule(body.starts_at), ends_at: parseSchedule(body.ends_at),
    };
    if (!row.image_url) return json({ error: 'Banner image is required' }, { status: 400 });
    const { data, error } = await s.from('banners').insert(row).select().single();
    if (error) return json({ error: error.message }, { status: 500 });
    return json(data);
  }
  if (resource === 'campaigns') {
    const row = {
      name: String(body.name || '').trim().slice(0, 160), description: String(body.description || '').slice(0, 2000),
      banner_image: String(body.banner_image || ''), product_ids: Array.isArray(body.product_ids) ? body.product_ids : [],
      active: body.active !== false,
      starts_at: parseSchedule(body.starts_at), ends_at: parseSchedule(body.ends_at),
    };
    if (!row.name) return json({ error: 'Name is required' }, { status: 400 });
    row.slug = await uniqueSlug('campaigns', body.slug || row.name);
    const { data, error } = await s.from('campaigns').insert(row).select().single();
    if (error) return json({ error: error.message }, { status: 500 });
    return json(data);
  }
  if (resource === 'coupons') {
    const c = cleanCoupon(body);
    if (!c.code) return json({ error: 'Coupon code is required (letters, numbers, - and _ only)' }, { status: 400 });
    const { data, error } = await s.from('coupons').insert(c).select().single();
    if (error) return json({ error: error.code === '23505' ? 'This coupon code already exists' : error.message }, { status: 500 });
    return json(data);
  }
  return json({ error: 'Not found' }, { status: 404 });
}

export async function PUT(req, { params }) {
  if (!isAdmin(req)) return json({ error: 'Unauthorized' }, { status: 401 });
  const path = (await params).path || [];
  const [resource, id] = path;
  const s = sb();
  if (!s) return json({ error: 'Database not connected' }, { status: 503 });
  const body = await req.json().catch(() => ({}));

  if (resource === 'settings' && !id) {
    for (const [k, v] of Object.entries(body)) {
      if (!SETTING_KEYS.includes(k)) continue;
      if (k === 'testimonials') {
        const list = (Array.isArray(v) ? v : []).filter(t => t && String(t.text || '').trim()).slice(0, 8).map(t => ({
          name: String(t.name || '').trim().slice(0, 80),
          text: String(t.text || '').trim().slice(0, 400),
          rating: Math.min(5, Math.max(1, parseInt(t.rating) || 5)),
        }));
        await setSetting(k, list);
      } else {
        await setSetting(k, v);
      }
    }
    return json({ ok: true });
  }
  if (resource === 'products' && id) {
    const p = cleanProduct(body);
    if (!p.name) return json({ error: 'Name is required' }, { status: 400 });
    p.slug = await uniqueSlug('products', body.slug || p.name, id);
    const { data, error } = await s.from('products').update(p).eq('id', id).select().single();
    if (error) return json({ error: error.message }, { status: 500 });
    return json(data);
  }
  if (resource === 'banners' && id) {
    const row = {
      title: String(body.title || '').slice(0, 160), subtitle: String(body.subtitle || '').slice(0, 300),
      image_url: String(body.image_url || ''), link: String(body.link || '/shop'),
      active: body.active !== false, sort_order: parseInt(body.sort_order) || 0,
      starts_at: parseSchedule(body.starts_at), ends_at: parseSchedule(body.ends_at),
    };
    const { data, error } = await s.from('banners').update(row).eq('id', id).select().single();
    if (error) return json({ error: error.message }, { status: 500 });
    return json(data);
  }
  if (resource === 'campaigns' && id) {
    const row = {
      name: String(body.name || '').trim().slice(0, 160), description: String(body.description || '').slice(0, 2000),
      banner_image: String(body.banner_image || ''), product_ids: Array.isArray(body.product_ids) ? body.product_ids : [],
      active: body.active !== false,
      starts_at: parseSchedule(body.starts_at), ends_at: parseSchedule(body.ends_at),
    };
    row.slug = await uniqueSlug('campaigns', body.slug || row.name, id);
    const { data, error } = await s.from('campaigns').update(row).eq('id', id).select().single();
    if (error) return json({ error: error.message }, { status: 500 });
    return json(data);
  }
  if (resource === 'coupons' && id) {
    const c = cleanCoupon(body);
    if (!c.code) return json({ error: 'Coupon code is required' }, { status: 400 });
    const { data, error } = await s.from('coupons').update(c).eq('id', id).select().single();
    if (error) return json({ error: error.code === '23505' ? 'This coupon code already exists' : error.message }, { status: 500 });
    return json(data);
  }
  return json({ error: 'Not found' }, { status: 404 });
}

export async function PATCH(req, { params }) {
  if (!isAdmin(req)) return json({ error: 'Unauthorized' }, { status: 401 });
  const [resource, id] = (await params).path || [];
  const s = sb();
  if (!s) return json({ error: 'Database not connected' }, { status: 503 });
  const body = await req.json().catch(() => ({}));
  if (resource === 'orders' && id) {
    const upd = { updated_at: new Date().toISOString() };
    if (body.status !== undefined) {
      if (!STATUSES.includes(body.status)) return json({ error: 'Invalid status' }, { status: 400 });
      upd.status = body.status;
    }
    if (body.delivery_note !== undefined) upd.delivery_note = String(body.delivery_note || '').slice(0, 300);
    if (!upd.status && upd.delivery_note === undefined) return json({ error: 'Nothing to update' }, { status: 400 });
    const { data, error } = await s.from('orders').update(upd).eq('id', id).select().single();
    if (error) return json({ error: error.message }, { status: 500 });
    if (upd.status) {
      try {
        await sendTelegram(`${STATUS_META[upd.status].icon} <b>${data.order_number}</b> marked <b>${upd.status}</b> from the admin panel.` +
          (upd.delivery_note !== undefined && data.delivery_note ? `\n📝 Delivery note: ${data.delivery_note}` : ''));
      } catch (e) { console.error('status notify failed', e.message); }
    }
    return json(data);
  }
  if (resource === 'custom-requests' && id) {
    const upd = {};
    if (body.status !== undefined) {
      if (!REQUEST_STATUSES.includes(body.status)) return json({ error: 'Invalid status' }, { status: 400 });
      upd.status = body.status;
    }
    if (body.admin_note !== undefined) upd.admin_note = String(body.admin_note || '').slice(0, 500);
    if (!Object.keys(upd).length) return json({ error: 'Nothing to update' }, { status: 400 });
    const { data, error } = await s.from('custom_requests').update(upd).eq('id', id).select().single();
    if (error) return json({ error: error.message }, { status: 500 });
    return json(data);
  }
  return json({ error: 'Not found' }, { status: 404 });
}

export async function DELETE(req, { params }) {
  if (!isAdmin(req)) return json({ error: 'Unauthorized' }, { status: 401 });
  const [resource, id] = (await params).path || [];
  const s = sb();
  if (!s) return json({ error: 'Database not connected' }, { status: 503 });
  if (['products', 'banners', 'campaigns', 'coupons', 'custom-requests'].includes(resource) && id) {
    const table = resource === 'custom-requests' ? 'custom_requests' : resource;
    const { error } = await s.from(table).delete().eq('id', id);
    if (error) return json({ error: error.message }, { status: 500 });
    return json({ ok: true });
  }
  return json({ error: 'Not found' }, { status: 404 });
}