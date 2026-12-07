// Inserts the 25 real products from catalog.mjs into Supabase (skips existing slugs).
import { createClient } from '@supabase/supabase-js';
import { readFileSync, existsSync } from 'fs';
import { catalog } from './catalog.mjs';

const manifest = JSON.parse(readFileSync(new URL('./photo-manifest.json', import.meta.url), 'utf8'));

if (existsSync('.env.local')) {
  for (const line of readFileSync('.env.local', 'utf8').split('\n')) {
    const m = line.match(/^([A-Z_]+)=(.*)$/);
    if (m && !process.env[m[1]]) process.env[m[1]] = m[2].trim();
  }
}
const s = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);

const rows = catalog.map(p => ({
  name: p.name, slug: p.slug, category: p.category, price: p.price,
  discount_percent: 0, featured: !!p.featured, stock: null,
  description: p.description,
  images: manifest[p.slug] || [`/products/${p.slug}.jpg`],
  variants: p.variants || [],
  material: p.material, size: p.size, care: p.care,
  active: true,
}));

const { data: existing } = await s.from('products').select('slug');
const have = new Set((existing || []).map(p => p.slug));
const fresh = rows.filter(r => !have.has(r.slug));
if (!fresh.length) { console.log('nothing new'); process.exit(0); }
const { data, error } = await s.from('products').insert(fresh).select('slug');
if (error) { console.error(error.message); process.exit(1); }
console.log(`inserted ${data.length} products`);