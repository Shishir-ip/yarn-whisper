import { NextResponse } from 'next/server';
import { sb, getSettings } from '@/lib/supabase';
import { webhookSecret } from '@/lib/auth';
import { STATUSES, STATUS_META, tk } from '@/lib/utils';
import { tgCall, saveChatId } from '@/lib/telegram';

const HELP = `🧶 <b>Yarn Whisper Admin Bot</b>

/orders — latest 8 orders
/order YW-XXXXXX — full order details
/confirm YW-XXXXXX — mark confirmed
/processing YW-XXXXXX — mark crafting
/ship YW-XXXXXX — mark shipped
/deliver YW-XXXXXX — mark delivered
/cancel YW-XXXXXX — cancel order
/stats — sales summary
/products — product list
/help — this message`;

async function reply(token, chatId, text) {
  await tgCall(token, 'sendMessage', { chat_id: chatId, text, parse_mode: 'HTML', disable_web_page_preview: true });
}

function orderLine(o) {
  return `<b>${o.order_number}</b> · ${STATUS_META[o.status]?.icon || ''} ${o.status} · ৳${o.total} · ${o.customer_name}`;
}

function orderDetail(o) {
  const items = (o.items || []).map(i => {
    const v = i.variants && Object.keys(i.variants).length ? ' (' + Object.values(i.variants).join(', ') + ')' : '';
    return `• ${i.name}${v} × ${i.qty} — ৳${i.price * i.qty}`;
  }).join('\n');
  return `🧶 <b>${o.order_number}</b> — ${STATUS_META[o.status]?.icon || ''} <b>${o.status.toUpperCase()}</b>\n\n${items}\n\n` +
    `Subtotal ৳${o.subtotal} · Savings ৳${o.savings}\n<b>Total ৳${o.total}</b>\n\n` +
    `👤 ${o.customer_name}\n📞 ${o.phone}\n📍 ${o.address}` + (o.note ? `\n📝 ${o.note}` : '') +
    `\n🕒 ${new Date(o.created_at).toLocaleString('en-GB', { timeZone: 'Asia/Dhaka' })}`;
}

async function setStatus(s, token, chatId, num, status) {
  const { data } = await s.from('orders').update({ status, updated_at: new Date().toISOString() })
    .eq('order_number', num).select().single();
  if (!data) { await reply(token, chatId, `❌ Order ${num} not found.`); return; }
  await reply(token, chatId, `${STATUS_META[status].icon} <b>${num}</b> is now <b>${status}</b>.`);
}

export async function POST(req) {
  const s = sb();
  if (!s) return NextResponse.json({ ok: true });
  const settings = await getSettings();
  const token = settings.telegram_bot_token;
  if (!token) return NextResponse.json({ ok: true });

  const header = req.headers.get('x-telegram-bot-api-secret-token');
  if (header !== webhookSecret(token)) return NextResponse.json({ ok: false }, { status: 403 });

  const update = await req.json().catch(() => ({}));

  // Inline button presses (Confirm / Ship / Deliver on order notifications)
  if (update.callback_query) {
    const cq = update.callback_query;
    const [action, num, status] = String(cq.data || '').split(':');
    if (action === 'status' && STATUSES.includes(status)) {
      await s.from('orders').update({ status, updated_at: new Date().toISOString() }).eq('order_number', num);
      await tgCall(token, 'answerCallbackQuery', { callback_query_id: cq.id, text: `${num} → ${status}` });
      await reply(token, cq.message.chat.id, `${STATUS_META[status].icon} <b>${num}</b> marked <b>${status}</b>.`);
    }
    return NextResponse.json({ ok: true });
  }

  const msg = update.message;
  if (!msg || !msg.text) return NextResponse.json({ ok: true });
  const chatId = msg.chat.id;
  const text = msg.text.trim();
  const [cmdRaw, ...args] = text.split(/\s+/);
  const cmd = cmdRaw.toLowerCase().replace(/@.*$/, '');
  const arg = (args[0] || '').toUpperCase();

  if (cmd === '/start') {
    await saveChatId(chatId);
    await reply(token, chatId, '🧶 Welcome! This chat is now connected to Yarn Whisper.\nYou will receive new order notifications here.\n\n' + HELP);
    return NextResponse.json({ ok: true });
  }

  // Only the registered admin chat can control the store
  if (String(chatId) !== String(settings.telegram_chat_id || '')) {
    await reply(token, chatId, 'This bot is private to the Yarn Whisper store admin.');
    return NextResponse.json({ ok: true });
  }

  if (cmd === '/help') await reply(token, chatId, HELP);
  else if (cmd === '/orders') {
    const { data } = await s.from('orders').select('*').order('created_at', { ascending: false }).limit(8);
    await reply(token, chatId, data?.length ? '🧺 <b>Latest orders</b>\n\n' + data.map(orderLine).join('\n') : 'No orders yet.');
  }
  else if (cmd === '/order') {
    if (!arg) { await reply(token, chatId, 'Usage: /order YW-XXXXXX'); }
    else {
      const { data } = await s.from('orders').select('*').eq('order_number', arg).maybeSingle();
      await reply(token, chatId, data ? orderDetail(data) : `❌ Order ${arg} not found.`);
    }
  }
  else if (['/confirm', '/processing', '/ship', '/deliver', '/cancel'].includes(cmd)) {
    const map = { '/confirm': 'confirmed', '/processing': 'processing', '/ship': 'shipped', '/deliver': 'delivered', '/cancel': 'cancelled' };
    if (!arg) await reply(token, chatId, `Usage: ${cmd} YW-XXXXXX`);
    else await setStatus(s, token, chatId, arg, map[cmd]);
  }
  else if (cmd === '/stats') {
    const { data } = await s.from('orders').select('total,status');
    const os = data || [];
    const valid = os.filter(o => o.status !== 'cancelled');
    const counts = STATUSES.map(st => `${STATUS_META[st].icon} ${st}: ${os.filter(o => o.status === st).length}`).join('\n');
    await reply(token, chatId, `📊 <b>Yarn Whisper Stats</b>\n\nOrders: ${os.length}\nRevenue (excl. cancelled): <b>৳${valid.reduce((a, o) => a + Number(o.total), 0)}</b>\n\n${counts}`);
  }
  else if (cmd === '/products') {
    const { data } = await s.from('products').select('name,price,discount_percent,active,stock').order('created_at', { ascending: false }).limit(20);
    await reply(token, chatId, data?.length
      ? '🧶 <b>Products</b>\n\n' + data.map(p => `${p.active ? '🟢' : '⚪'} ${p.name} — ${tk(p.price)}${p.discount_percent ? ` (-${p.discount_percent}%)` : ''}${p.stock !== null ? ` · stock ${p.stock}` : ''}`).join('\n')
      : 'No products yet.');
  }
  else await reply(token, chatId, 'Unknown command.\n\n' + HELP);

  return NextResponse.json({ ok: true });
}