// Processes the 4 Rose Gajra photos and inserts the product with priced variants.
import sharp from 'sharp';
import { createClient } from '@supabase/supabase-js';
import { readFileSync, existsSync } from 'fs';

if (existsSync('.env.local')) {
  for (const line of readFileSync('.env.local', 'utf8').split('\n')) {
    const m = line.match(/^([A-Z_]+)=(.*)$/);
    if (m && !process.env[m[1]]) process.env[m[1]] = m[2].trim();
  }
}

const ROOT = 'C:/Users/SHISHIR/Downloads/Yarn Whisper';

// Verified true-red themed versions (v2). Never tint — it destroys the red.
const jobs = [
  [`${ROOT}/rose-gajra-flatlay-v2.png`, 'rose-gajra-1.jpg'],
  [`${ROOT}/rose-gajra-flatlay6-v2.png`, 'rose-gajra-2.jpg'],
  [`${ROOT}/rose-gajra-closeup-v2.png`, 'rose-gajra-3.jpg'],
  [`${ROOT}/rose-gajra-cord-v2.png`, 'rose-gajra-4.jpg'],
];

for (const [src, out] of jobs) {
  await sharp(src).resize({ width: 1200, withoutEnlargement: true }).jpeg({ quality: 82 }).toFile(`public/products/${out}`);
  console.log('processed', out);
}

const s = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);
const row = {
  name: 'Red Rose Gajra',
  slug: 'red-rose-gajra',
  category: 'Gajra',
  price: 550,
  discount_percent: 0,
  featured: false,
  stock: null,
  description: 'A classic gajra reimagined in crochet — a row of deep-red roses that never wilts. Wear it in a bun or braid for weddings, holud, mehendi or any festive day, or keep it as a keepsake. Choose 5 roses for a lighter look or 6 roses for a fuller strand. Each rose is hand-crocheted stitch by stitch with soft cotton-blend yarn and finished with green leaf ties at both ends.',
  images: ['/products/rose-gajra-1.jpg', '/products/rose-gajra-2.jpg', '/products/rose-gajra-3.jpg', '/products/rose-gajra-4.jpg'],
  variants: [
    { name: 'Flowers', options: ['5 Flowers', '6 Flowers'], prices: { '5 Flowers': 550, '6 Flowers': 650 } },
  ],
  material: 'Soft cotton-blend yarn, hand-crocheted',
  size: 'Approx. 25–30 cm strand (5 roses) / 30–35 cm (6 roses)',
  care: 'Spot clean gently with cool water and mild soap. Reshape the roses with your fingers and dry flat in shade. Store loosely coiled — never crush under weight.',
  active: true,
};

const { data: existing } = await s.from('products').select('id').eq('slug', row.slug).maybeSingle();
if (existing) {
  const { error } = await s.from('products').update(row).eq('id', existing.id);
  if (error) { console.error(error.message); process.exit(1); }
  console.log('updated existing red-rose-gajra');
} else {
  const { error } = await s.from('products').insert(row);
  if (error) { console.error(error.message); process.exit(1); }
  console.log('inserted red-rose-gajra');
}