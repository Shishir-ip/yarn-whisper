import Link from 'next/link';
import { notFound } from 'next/navigation';
import { sb, dbList, getSettings } from '@/lib/supabase';
import Gallery from '@/components/Gallery';
import ProductActions from '@/components/ProductActions';
import ProductCard from '@/components/ProductCard';
import Reveal from '@/components/Reveal';
import { YarnBall } from '@/components/YarnDecor';
import { Icon } from '@/components/Icons';
import { effectivePrice, tk, SITE_URL } from '@/lib/utils';
import { categorySlug, breadcrumbLd } from '@/lib/seo';
import { WishButton } from '@/components/Wishlist';
import { TrackView } from '@/components/RecentlyViewed';
import StickyBuyBar from '@/components/StickyBuyBar';

export const revalidate = 60;

async function getProduct(slug) {
  const s = sb();
  if (!s) return null;
  const { data } = await s.from('products').select('*').eq('slug', slug).eq('active', true).maybeSingle();
  return data;
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const p = await getProduct(slug);
  if (!p) return {};
  const price = effectivePrice(p);
  const cat = (p.category || 'handmade crochet').toLowerCase();
  const description = `${p.name}: handmade crochet ${cat} for ${tk(price)}. Order online from Yarn Whisper — delivery all over Bangladesh, custom colours available.`.slice(0, 160);
  return {
    title: { absolute: `${p.name} — ${tk(price)} | Crochet in Bangladesh` },
    description,
    alternates: { canonical: `/product/${slug}` },
    openGraph: {
      title: `${p.name} — ${tk(price)} | Yarn Whisper`,
      description,
      images: [p.images?.[0] || '/cover.jpg'],
      type: 'website',
    },
  };
}

const DEFAULT_CARE = 'Hand wash gently in cool water with mild soap. Press out water with a towel — do not wring. Dry flat in shade, away from sharp objects and velcro. With a little care, your piece will stay beautiful for years.';

export default async function ProductPage({ params }) {
  const { slug } = await params;
  const product = await getProduct(slug);
  if (!product) notFound();

  const [all, settings] = await Promise.all([
    dbList('products', { filter: { active: true } }),
    getSettings(),
  ]);
  const sameCat = all.filter(p => p.id !== product.id && p.category === product.category);
  const others = all.filter(p => p.id !== product.id && p.category !== product.category);
  const related = [...sameCat, ...others].slice(0, 4);
  const price = effectivePrice(product);
  const hasDiscount = Number(product.discount_percent) > 0;
  const vPrices = (product.variants || []).flatMap(v => Object.values(v.prices || {}).map(Number)).filter(n => n > 0);
  const dPct = Number(product.discount_percent) || 0;
  const vLow = vPrices.length ? Math.round(Math.min(...vPrices, Number(product.price)) * (1 - dPct / 100)) : price;
  const vHigh = vPrices.length ? Math.round(Math.max(...vPrices, Number(product.price)) * (1 - dPct / 100)) : price;
  const hasRange = vHigh > vLow;
  const lowStock = product.stock !== null && product.stock !== undefined && Number(product.stock) > 0 && Number(product.stock) <= 3;

  const specs = [
    ['Material', product.material],
    ['Size', product.size],
    ['Category', product.category],
    ['Availability', product.stock === null || product.stock === undefined ? 'Made to order' : Number(product.stock) > 0 ? `${product.stock} ready to ship` : 'Pre-order via Facebook'],
  ].filter(([, v]) => v);

  const jsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': 'Product',
      name: product.name,
      description: (product.description || '').slice(0, 500),
      image: (product.images?.length ? product.images : ['/cover.jpg']).map(i => i.startsWith('/') ? SITE_URL + i : i),
      brand: { '@type': 'Brand', name: 'Yarn Whisper' },
      category: product.category || undefined,
      offers: hasRange ? {
        '@type': 'AggregateOffer',
        url: `${SITE_URL}/product/${product.slug}`,
        priceCurrency: 'BDT',
        lowPrice: vLow,
        highPrice: vHigh,
        offerCount: vPrices.length || 1,
        availability: product.stock !== null && Number(product.stock) <= 0 ? 'https://schema.org/PreOrder' : 'https://schema.org/InStock',
        areaServed: 'BD',
      } : {
        '@type': 'Offer',
        url: `${SITE_URL}/product/${product.slug}`,
        priceCurrency: 'BDT',
        price,
        itemCondition: 'https://schema.org/NewCondition',
        availability: product.stock !== null && Number(product.stock) <= 0 ? 'https://schema.org/PreOrder' : 'https://schema.org/InStock',
        areaServed: 'BD',
      },
    },
    breadcrumbLd([
      ['Home', '/'],
      ['Shop', '/shop'],
      ...(product.category ? [[product.category, '/category/' + categorySlug(product.category)]] : []),
      [product.name, `/product/${product.slug}`],
    ]),
  ];

  return (
    <div className="page-enter section" style={{ overflow: 'hidden' }}>
      {jsonLd.map((ld, i) => <script key={i} type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />)}
      <TrackView slug={product.slug} />
      <YarnBall className="float-b" size={70} style={{ top: 40, right: '2%' }} />
      <div className="container">
        <p className="crumbs">
          <Link href="/">Home</Link> · <Link href="/shop">Shop</Link>
          {product.category && <> · <Link href={'/category/' + categorySlug(product.category)}>{product.category}</Link></>}
          {' '}· <span>{product.name}</span>
        </p>
        <div className="pd">
          <Gallery images={product.images} name={product.name} />
          <div className="pd-info">
            <span className="pcard-cat">{product.category || 'Handmade'}</span>
            <div className="pd-title-row">
              <h1>{product.name}</h1>
              <WishButton product={product} showLabel />
            </div>
            <div className="pd-price">
              <span className="price-now">{hasRange ? `${tk(vLow)} – ${tk(vHigh)}` : tk(price)}</span>
              {hasDiscount && <>
                <span className="price-was" style={{ fontSize: '1.1rem' }}>{tk(product.price)}</span>
                <span className="save-pill">Save {product.discount_percent}%</span>
              </>}
              {lowStock && <span className="save-pill stock-pill">Only {product.stock} left</span>}
            </div>
            <p className="pd-desc">{product.description || 'A lovingly handmade crochet piece, crafted stitch by stitch.'}</p>
            <div id="pd-actions">
              <ProductActions product={product} whatsapp={settings.whatsapp} />
            </div>
            <div className="pd-meta">
              <span><Icon name="yarn" size={15} /> 100% handmade — slight variations make your piece unique</span>
              <span><Icon name="truck" size={15} /> Delivery all over Bangladesh</span>
              <span><Icon name="chat" size={15} /> We'll contact you after ordering to confirm details</span>
            </div>
          </div>
        </div>

        <div className="pd-extra">
          {specs.length > 0 && (
            <div className="spec-card">
              <h3><Icon name="note" size={17} /> Details</h3>
              <table className="spec-table">
                <tbody>
                  {specs.map(([k, v]) => <tr key={k}><th>{k}</th><td>{v}</td></tr>)}
                </tbody>
              </table>
            </div>
          )}
          <details className="care-card">
            <summary><Icon name="flower" size={17} /> Care instructions <Icon name="chevronDown" size={16} className="care-chev" /></summary>
            <p>{product.care || DEFAULT_CARE}</p>
          </details>
        </div>

        {related.length > 0 && (
          <div style={{ marginTop: 60 }}>
            <Reveal className="section-head">
              <span className="script">you may also love</span>
              <h2>{sameCat.length ? `More from ${product.category}` : 'More handmade pieces'}</h2>
            </Reveal>
            <div className="grid-products">
              {related.map((p, i) => <Reveal key={p.id} delay={i * 70}><ProductCard product={p} /></Reveal>)}
            </div>
          </div>
        )}
      </div>
      <StickyBuyBar product={product} />
    </div>
  );
}