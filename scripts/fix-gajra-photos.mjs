// Replaces the Red Rose Gajra photos with the verified true-red themed versions.
// No tint — color must stay exactly as the original deep red.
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
const images = ['/products/rose-gajra-1.jpg', '/products/rose-gajra-2.jpg', '/products/rose-gajra-3.jpg', '/products/rose-gajra-4.jpg'];
const { error } = await s.from('products').update({ images }).eq('slug', 'red-rose-gajra');
if (error) { console.error(error.message); process.exit(1); }
console.log('updated red-rose-gajra images:', images.join(', '));
