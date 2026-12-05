// One-time starter content. Run: node scripts/seed.mjs (needs SUPABASE_URL + SUPABASE_SERVICE_ROLE_KEY env or .env.local)
import { createClient } from '@supabase/supabase-js';
import { readFileSync, existsSync } from 'fs';

if (existsSync('.env.local')) {
  for (const line of readFileSync('.env.local', 'utf8').split('\n')) {
    const m = line.match(/^([A-Z_]+)=(.*)$/);
    if (m && !process.env[m[1]]) process.env[m[1]] = m[2].trim();
  }
}
const s = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);

const products = [
  {
    name: 'Everlasting Rose Bouquet', slug: 'everlasting-rose-bouquet', category: 'Flowers',
    price: 850, discount_percent: 10, featured: true, stock: null,
    description: 'Five hand-crocheted roses in dusty pink, terracotta and cream with soft green leaves — a bouquet that never wilts.\n\nPerfect for anniversaries, birthdays, or a shelf that deserves something beautiful. Each rose is shaped stitch by stitch over several hours.\n\nHeight: approx. 25 cm. Yarn: premium soft cotton blend.',
    images: ['/products/rose-bouquet.jpg'],
    variants: [{ name: 'Colour Theme', options: ['Blush & Cream', 'Terracotta Mix', 'Custom (tell us!)'] }],
  },
  {
    name: 'Strawberry Charm Keychain', slug: 'strawberry-charm-keychain', category: 'Keychains',
    price: 250, discount_percent: 0, featured: true, stock: 12,
    description: 'A tiny amigurumi strawberry with hand-stitched seeds and a golden keyring — pocket-sized sweetness for your keys, bag or zipper.\n\nSize: approx. 5 cm. Makes the cutest little gift.',
    images: ['/products/strawberry-keychain.jpg'],
    variants: [{ name: 'Charm', options: ['Strawberry', 'Double Strawberry'] }],
  },
  {
    name: 'Cuddle Bunny Amigurumi', slug: 'cuddle-bunny-amigurumi', category: 'Amigurumi',
    price: 1200, discount_percent: 15, featured: true, stock: null,
    description: 'A soft cream bunny with long floppy ears, embroidered eyes and a terracotta bow — crocheted with baby-safe yarn and lots of patience.\n\nHeight: approx. 18 cm. A keepsake friend for desks, shelves and small hands.',
    images: ['/products/bunny-plush.jpg'],
    variants: [{ name: 'Bow Colour', options: ['Terracotta', 'Dusty Pink', 'Sage Green'] }],
  },
];

const { data: existing } = await s.from('products').select('slug');
const have = new Set((existing || []).map(p => p.slug));
const fresh = products.filter(p => !have.has(p.slug));
if (fresh.length) {
  const { data: inserted, error } = await s.from('products').insert(fresh).select();
  if (error) { console.error('products:', error.message); process.exit(1); }
  console.log(`Added ${inserted.length} products`);

  const { data: camp } = await s.from('campaigns').select('id').eq('slug', 'launch-collection').maybeSingle();
  if (!camp) {
    await s.from('campaigns').insert({
      name: 'Launch Collection', slug: 'launch-collection',
      description: 'Our very first collection — the pieces that started Yarn Whisper. Special launch prices for a limited time.',
      banner_image: '/cover.jpg', product_ids: inserted.map(p => p.id), active: true,
    });
    console.log('Added Launch Collection campaign');
  }
} else console.log('Products already seeded — nothing to do');