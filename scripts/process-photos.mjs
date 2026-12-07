// Processes enhanced PNGs + warm-graded originals into public/products/<slug>.jpg and <slug>-alt.jpg
import sharp from 'sharp';
import { existsSync } from 'fs';
import { catalog } from './catalog.mjs';

const root = 'C:/Users/SHISHIR/Downloads/Yarn Whisper';
const outDir = `${root}/yarn-whisper/public/products`;

// Products whose themed edit was unavailable (safety filter / media balance): use graded real photo as main.
const fallbackMain = {
  'spider-hero-keychain': 'p04',
  'red-blossom-snap-clip': 'p07',
  'velvet-rose-hair-flower': 'p27',
  'maroon-gajra-wrap': 'p24',
  'sunflower-granny-top': 'p36',
  'sunflower-glasses-holder': 'p19',
  'blossom-mirror-decor': 'p21',
  'bow-baby-booties': 'p06',
};

async function warm(src, out, w = 1200) {
  const meta = await sharp(src).metadata();
  const h = Math.round((meta.height * Math.min(w, meta.width)) / meta.width);
  const width = Math.min(w, meta.width);
  const base = await sharp(src).resize(width, h).modulate({ brightness: 1.07, saturation: 1.18 }).gamma(1.05).toBuffer();
  const vig = Buffer.from(`<svg width="${width}" height="${h}"><defs><radialGradient id="v" cx="50%" cy="46%" r="72%"><stop offset="62%" stop-color="#000" stop-opacity="0"/><stop offset="100%" stop-color="#3a2a1a" stop-opacity="0.22"/></radialGradient></defs><rect width="100%" height="100%" fill="url(#v)"/></svg>`);
  const warmLayer = Buffer.from(`<svg width="${width}" height="${h}"><rect width="100%" height="100%" fill="#f2e0c8" opacity="0.07"/></svg>`);
  await sharp(base).composite([{ input: warmLayer, blend: 'soft-light' }, { input: vig }]).jpeg({ quality: 85 }).toFile(out);
}

const manifest = {};
for (const p of catalog) {
  const mainOut = `${outDir}/${p.slug}.jpg`;
  const altOut = `${outDir}/${p.slug}-alt.jpg`;
  const hasEdit = p.slug === 'blue-lily-hair-flower' || existsSync(`${root}/${p.main}.png`);
  const mainPhotoSrc = hasEdit ? null : (fallbackMain[p.slug] || p.altSrc);
  if (p.slug === 'blue-lily-hair-flower') {
    await sharp(`${root}/blue-lily-enhanced.png`).resize(1200, 1200, { fit: 'inside' }).jpeg({ quality: 85 }).toFile(mainOut);
  } else if (hasEdit) {
    await sharp(`${root}/${p.main}.png`).resize(1200, 1200, { fit: 'inside' }).jpeg({ quality: 85 }).toFile(mainOut);
  } else {
    // No themed edit available (safety filter / media balance): warm-grade the real photo as main.
    await warm(`${root}/product-photos/${mainPhotoSrc}.jpg`, mainOut);
  }
  const images = [`/products/${p.slug}.jpg`];
  if (mainPhotoSrc !== p.altSrc) {
    await warm(`${root}/product-photos/${p.altSrc}.jpg`, altOut);
    images.push(`/products/${p.slug}-alt.jpg`);
  }
  manifest[p.slug] = images;
  console.log('ok', p.slug, images.length);
}
await import('fs').then(fs => fs.writeFileSync(new URL('./photo-manifest.json', import.meta.url), JSON.stringify(manifest, null, 2)));
console.log('all photos processed');