import { getSettings, setSetting } from './supabase';
import { webhookSecret } from './auth';

const API = (token, method) => `https://api.telegram.org/bot${token}/${method}`;

export async function tgCall(token, method, payload) {
  const res = await fetch(API(token, method), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  return res.json();
}

export async function getTelegram() {
  const s = await getSettings();
  return { token: s.telegram_bot_token || '', chatId: s.telegram_chat_id || '' };
}

export async function sendTelegram(text, extra = {}) {
  const { token, chatId } = await getTelegram();
  if (!token || !chatId) return { ok: false, skipped: true };
  try {
    return await tgCall(token, 'sendMessage', {
      chat_id: chatId, text, parse_mode: 'HTML', disable_web_page_preview: true, ...extra,
    });
  } catch (e) { return { ok: false, error: e.message }; }
}

export function orderMessage(o) {
  const lines = o.items.map(i => {
    const v = i.variants && Object.keys(i.variants).length
      ? ' (' + Object.entries(i.variants).map(([k, v]) => `${k}: ${v}`).join(', ') + ')' : '';
    return `• ${i.name}${v} × ${i.qty} — ৳${i.price * i.qty}`;
  }).join('\n');
  return `🧶 <b>New Order ${o.order_number}</b>\n\n${lines}\n\n` +
    (o.coupon_code ? `🏷 Coupon ${o.coupon_code}: −৳${o.coupon_discount}\n` : '') +
    `<b>Total: ৳${o.total}</b>\n👤 ${o.customer_name}\n📞 ${o.phone}\n📍 ${o.address}` +
    (o.note ? `\n📝 ${o.note}` : '');
}

export async function notifyNewOrder(o) {
  return sendTelegram(orderMessage(o), {
    reply_markup: {
      inline_keyboard: [[
        { text: '✅ Confirm', callback_data: `status:${o.order_number}:confirmed` },
        { text: '🚚 Ship', callback_data: `status:${o.order_number}:shipped` },
        { text: '📦 Deliver', callback_data: `status:${o.order_number}:delivered` },
      ]],
    },
  });
}

export async function setupWebhook(token, siteUrl) {
  return tgCall(token, 'setWebhook', {
    url: `${siteUrl}/api/telegram/webhook`,
    secret_token: webhookSecret(token),
    allowed_updates: ['message', 'callback_query'],
  });
}

export async function saveChatId(id) { await setSetting('telegram_chat_id', String(id)); }