import { NextResponse } from 'next/server';
import { sb } from '@/lib/supabase';

export const revalidate = 300;

// Public trust counters (no customer data).
export async function GET() {
  const s = sb();
  if (!s) return NextResponse.json({ delivered: 0 });
  const { count } = await s.from('orders').select('id', { count: 'exact', head: true }).eq('status', 'delivered');
  return NextResponse.json({ delivered: count || 0 });
}
