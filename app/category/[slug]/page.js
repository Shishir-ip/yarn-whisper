import Link from 'next/link';
import { notFound } from 'next/navigation';
import { dbList } from '@/lib/supabase';
import ProductCard from '@/components/ProductCard';
import Reveal from '@/components/Reveal';
import { YarnBall } from '@/components/YarnDecor';
import { Icon } from '@/components/Icons';
import { effectivePrice, tk, SITE_URL } from '@/lib/utils';
import { categoryBySlug, categorySeo, categorySlug, breadcrumbLd, faqLd, CATEGORY_SEO } from '@/lib/seo';

export const revalidate = 60;

async function loadCat(slug) {
  const meta = categoryBySlug(slug);
  const products = await dbList('products', { filter: { active: true } });
  if (meta) {
    const list = products.filter(p => p.category === meta.name);
    return list.length ? { name: meta.name, seo: meta, list, all: products } : null;
  }
  // Categories created later from admin: match slugified name.
  const names = [...new Set(products.map(p => p.category).filter(Boolean))];
  const name = names.find(n => categorySlug(n) === slug);
  if (!name) return null;
  const list = products.filter(p => p.category === name);
  return list.length ? { name, seo: categorySeo(name), list, all: products } : null;
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const cat = await loadCat(slug);
  if (!cat) return {};
  const prices = cat.list.map(effectivePrice);
  const min = Math.min(...prices), max = Math.max(...prices);
  const range = min === max ? tk(min) : `${tk(min)} to ${tk(max)}`;
  const title = `${cat.seo.title} — ${range}`;
  const description = `${cat.seo.label} handmade in Bangladesh. ${cat.list.length} designs, prices ${range}. Order online from Yarn Whisper — nationwide delivery, custom colours available.`;
  return {
    title: { absolute: `${title} | Yarn Whisper` },
    description,
    alternates: { canonical: `/category/${slug}` },
    openGraph: { title, description, images: [cat.list[0].images?.[0] || '/cover.jpg'], type: 'website' },
  };
}

export default async function CategoryPage({ params }) {
  const { slug } = await params;
  const cat = await loadCat(slug);
  if (!cat) notFound();
  const { seo, list } = cat;
  const prices = list.map(effectivePrice);
  const min = Math.min(...prices), max = Math.max(...prices);
  const range = min === max ? tk(min) : `${tk(min)} – ${tk(max)}`;

  const faqs = [
    [`What is the price of ${seo.label.toLowerCase()} in Bangladesh?`,
      `At Yarn Whisper, ${seo.label.toLowerCase()} prices range from ${tk(min)} to ${tk(max)} depending on the design, size and hours of handwork. Every piece is crocheted by hand in Bangladesh — the exact price of each design is shown on this page.`],
    [`Where can I buy handmade ${seo.label.toLowerCase()} online in Bangladesh?`,
      `You can order directly from this page — add a piece to the cart, enter your name, phone and address, and we will contact you to confirm payment (bKash, Nagad or cash on delivery where available) and delivery anywhere in Bangladesh.`],
    [`Can I get a custom colour or design?`,
      `Yes. Almost every piece can be crocheted in your preferred colours. Use the custom order form or message our Facebook page; we will confirm the price and making time before starting.`],
  ];

  const jsonLd = [
    breadcrumbLd([['Home', '/'], ['Shop', '/shop'], [seo.label, `/category/${slug}`]]),
    faqLd(faqs),
    {
      '@context': 'https://schema.org',
      '@type': 'ItemList',
      name: seo.title,
      numberOfItems: list.length,
      itemListElement: list.map((p, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        url: `${SITE_URL}/product/${p.slug}`,
        name: p.name,
      })),
    },
  ];

  const otherCats = [...new Set(cat.all.map(p => p.category).filter(c => c && c !== cat.name))].slice(0, 6);

  return (
    <div className="page-enter section" style={{ overflow: 'hidden' }}>
      {jsonLd.map((ld, i) => <script key={i} type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />)}
      <YarnBall className="float-a" size={72} style={{ top: 20, right: '3%' }} />
      <div className="container">
        <p className="crumbs"><Link href="/">Home</Link> · <Link href="/shop">Shop</Link> · <span>{seo.label}</span></p>
        <div className="section-head" style={{ textAlign: 'left', maxWidth: 760 }}>
          <span className="script">handmade in bangladesh</span>
          <h1 style={{ fontSize: 'clamp(1.6rem, 4vw, 2.3rem)' }}>{seo.title}</h1>
          <p>{list.length} handmade {list.length === 1 ? 'design' : 'designs'} · prices <strong>{range}</strong> · delivery all over Bangladesh</p>
        </div>
        <div className="prose" style={{ margin: '0 0 28px', maxWidth: 860 }}>
          <p>{seo.intro}</p>
        </div>
        <div className="grid-products">
          {list.map((p, i) => <Reveal key={p.id} delay={(i % 4) * 60}><ProductCard product={p} /></Reveal>)}
        </div>

        <div className="prose" style={{ marginTop: 40, maxWidth: 860 }}>
          <h2>About our {seo.label.toLowerCase()}</h2>
          <p>{seo.extra}</p>
          <h2>{seo.label} price in Bangladesh — FAQs</h2>
        </div>
        <div style={{ maxWidth: 860 }}>
          {faqs.map(([q, a]) => (
            <details className="faq-item" key={q}>
              <summary>{q}</summary>
              <div className="a">{a}</div>
            </details>
          ))}
        </div>

        <div className="guide-links">
          <Link href="/crochet-price-in-bangladesh" className="see-all">Full crochet price guide <Icon name="arrowRight" size={15} /></Link>
          {(cat.name === 'Flowers' || cat.name === 'Hair Flowers' || cat.name === 'Gajra') && (
            <Link href="/crochet-flower-price-in-bangladesh" className="see-all">Crochet flower price guide <Icon name="arrowRight" size={15} /></Link>
          )}
          <Link href="/custom-order" className="see-all">Request a custom piece <Icon name="needle" size={15} /></Link>
        </div>
        {otherCats.length > 0 && (
          <div className="cat-chips" style={{ marginTop: 18 }}>
            {otherCats.map(c => <Link key={c} href={'/category/' + categorySlug(c)} className="cat-chip">{c}</Link>)}
          </div>
        )}
      </div>
    </div>
  );
}