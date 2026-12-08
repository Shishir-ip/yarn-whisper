import { NextResponse } from 'next/server';
import { dbList } from '@/lib/supabase';

export const revalidate = 60;

export async function GET() {
  const products = await dbList('products', { filter: { active: true } });
  return NextResponse.json(products);
}
