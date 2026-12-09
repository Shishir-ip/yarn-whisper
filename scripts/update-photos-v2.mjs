// Converts themed PNGs + lifestyle hero into optimized site JPGs,
// then updates product images and the home banner in Supabase.
import sharp from 'sharp';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = 'C:/Users/SHISHIR/Downloads/Yarn Whisper';
const PUB = path.join(ROOT, 'yarn-whisper/public');

const jobs = [
  ['red-blossom-snap-clip-themed.png', 'products/red-blossom-snap-clip.jpg'],
  ['maroon-gajra-themed.png', 'products/maroon-gajra-wrap.jpg'],
  ['granny-top-themed.png', 'products/sunflower-granny-top.jpg'],
  ['glasses-holder-themed.png', 'products/sunflower-glasses-holder.jpg'],
  ['mirror-decor-themed.png', 'products/blossom-mirror-decor.jpg'],
  ['baby-booties-themed.png', 'products/bow-baby-booties.jpg'],
];

for (const [src, dest] of jobs) {
  const out = path.join(PUB, dest);
  await sharp(path.join(ROOT, src)).resize(1024, 1024, { fit: 'cover' }).jpeg({ quality: 82, mozjpeg: true }).toFile(out);
  console.log(dest, Math.round(fs.statSync(out).size / 1024) + 'KB');
}

// Hero: keep full composition, width 1600
const heroOut = path.join(PUB, 'hero-lifestyle.jpg');
await sharp(path.join(ROOT, 'yarn-whisper-lifestyle-hero.png')).resize(1600).jpeg({ quality: 84, mozjpeg: true }).toFile(heroOut);
console.log('hero-lifestyle.jpg', Math.round(fs.statSync(heroOut).size / 1024) + 'KB');

// Sample hero corner color so the letterbox background blends
const { data, info } = await sharp(heroOut).resize(8, 8, { fit: 'fill' }).raw().toBuffer({ resolveWithObject: true });
const px = (x, y) => { const o = (y * info.width + x) * info.channels; return [data[o], data[o + 1], data[o + 2]]; };
const hex = (c) => '#' + c.map(v => v.toString(16).padStart(2, '0')).join('');
console.log('hero corners:', hex(px(0, 0)), hex(px(7, 0)), hex(px(0, 7)), hex(px(7, 7)));

// ---- DB updates ----
const env = fs.readFileSync(path.join(ROOT, 'yarn-whisper/.env.local'), 'utf8');
for (const l of env.split(/\r?\n/)) { const i = l.indexOf('='); if (i > 0 && !l.startsWith('#')) process.env[l.slice(0, i)] = l.slice(i + 1); }
const { sb } = await import('../lib/supabase.js');
const s = sb();

const updates = [
  ['red-blossom-snap-clip', '/products/red-blossom-snap-clip.jpg'],
  ['maroon-gajra-wrap', '/products/maroon-gajra-wrap.jpg'],
  ['sunflower-granny-top', '/products/sunflower-granny-top.jpg'],
  ['sunflower-glasses-holder', '/products/sunflower-glasses-holder.jpg'],
  ['blossom-mirror-decor', '/products/blossom-mirror-decor.jpg'],
  ['bow-baby-booties', '/products/bow-baby-booties.jpg'],
];
for (const [slug, main] of updates) {
  const { data: p, error } = await s.from('products').select('id,images').eq('slug', slug).maybeSingle();
  if (error || !p) { console.log('MISS', slug, error?.message); continue; }
  const rest = (p.images || []).slice(1);
  const images = [main, ...rest];
  const { error: e2 } = await s.from('products').update({ images }).eq('id', p.id);
  console.log(slug, e2 ? 'FAIL ' + e2.message : 'ok -> ' + images.join(', '));
}

const { data: banners } = await s.from('banners').select('id,image_url');
for (const b of banners || []) {
  if (b.image_url === '/cover.jpg') {
    const { error } = await s.from('banners').update({ image_url: '/hero-lifestyle.jpg' }).eq('id', b.id);
    console.log('banner', b.id, error ? 'FAIL ' + error.message : '-> /hero-lifestyle.jpg');
  }
}
console.log('done');