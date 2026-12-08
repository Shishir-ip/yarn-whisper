import { NextResponse } from 'next/server';
import { sb } from '@/lib/supabase';
import { sendTelegram } from '@/lib/telegram';
import { rateLimit, tooMany } from '@/lib/ratelimit';

export async function POST(req) {
  if (!rateLimit(req, 'custom', 3, 10 * 60 * 1000)) return tooMany();
  const s = sb();
  if (!s) return NextResponse.json({ error: 'The shop is being set up — please try again shortly.' }, { status: 503 });

  let body;
  try { body = await req.json(); } catch { return NextResponse.json({ error: 'Invalid request' }, { status: 400 }); }

  const name = String(body.name || '').trim();
  const phone = String(body.phone || '').trim();
  const description = String(body.description || '').trim();
  const photoUrl = String(body.photo_url || '').trim();
  const budget = String(body.budget || '').trim();

  if (name.length < 2) return NextResponse.json({ error: 'Please enter your name' }, { status: 400 });
  if (!/^(\+?88)?01[3-9]\d{8}$/.test(phone.replace(/[\s-]/g, ''))) return NextResponse.json({ error: 'Please enter a valid Bangladeshi phone number' }, { status: 400 });
  if (description.length < 10) return NextResponse.json({ error: 'Please describe your idea in a little more detail (at least 10 characters)' }, { status: 400 });
  if (photoUrl && !/^https?:\/\//.test(photoUrl)) return NextResponse.json({ error: 'Photo link must start with http:// or https://' }, { status: 400 });

  const row = {
    name: name.slice(0, 120), phone: phone.slice(0, 20),
    description: description.slice(0, 2000), photo_url: photoUrl.slice(0, 500), budget: budget.slice(0, 80),
  };
  const { data, error } = await s.from('custom_requests').insert(row).select().single();
  if (error) return NextResponse.json({ error: 'Could not send your request. Please try again.' }, { status: 500 });

  try {
    await sendTelegram(
      `🪡 <b>Custom Order Request</b>\n\n👤 ${data.name}\n📞 ${data.phone}\n` +
      (data.budget ? `💰 Budget: ${data.budget}\n` : '') +
      `📝 ${data.description}` + (data.photo_url ? `\n🖼 ${data.photo_url}` : '') +
      `\n\nManage it in Admin → Custom Requests.`
    );
  } catch (e) { console.error('telegram custom request notify failed', e.message); }

  return NextResponse.json({ ok: true });
}
