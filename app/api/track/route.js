import { NextResponse } from 'next/server';
import { sb } from '@/lib/supabase';

export async function GET(req) {
  const s = sb();
  if (!s) return NextResponse.json({ error: 'Tracking is being set up — please try again shortly.' }, { status: 503 });
  const number = (new URL(req.url).searchParams.get('number') || '').trim().toUpperCase();
  if (!/^YW-[A-Z0-9]{4,10}$/.test(number)) return NextResponse.json({ error: 'Enter a valid order number (like YW-ABC123)' }, { status: 400 });
  const { data } = await s.from('orders').select('order_number,status,created_at,updated_at,items,total,delivery_note').eq('order_number', number).maybeSingle();
  if (!data) return NextResponse.json({ error: 'No order found with that number' }, { status: 404 });
  return NextResponse.json({
    order_number: data.order_number, status: data.status, created_at: data.created_at, updated_at: data.updated_at,
    total: data.total, delivery_note: data.delivery_note || '',
    items: (data.items || []).map(i => ({ name: i.name, qty: i.qty })),
  });
}