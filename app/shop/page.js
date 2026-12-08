import { Suspense } from 'react';
import { dbList, getSettings } from '@/lib/supabase';
import ProductCard from '@/components/ProductCard';
import ShopToolbar from '@/components/ShopToolbar';
import Reveal from '@/components/Reveal';
import Empty from '@/components/Empty';
import { YarnBall, CrochetFlower } from '@/components/YarnDecor';
import { effectivePrice } from '@/lib/utils';
import { categorySeo, categorySlug } from '@/lib/seo';

export async function generateMetadata({ searchParams }) {
  const sp = await searchParams;
  const cat = sp.category || '';
  if (cat) {
    const seo = categorySeo(cat);
    return {
      title: `${seo.label} — Handmade Crochet`,
      description: `Shop handmade ${seo.label.toLowerCase()} online in Bangladesh. Real prices in ৳, nationwide delivery, custom colours available.`,
      alternates: { canonical: '/category/' + categorySlug(cat) },
    };
  }
  return {
    title: 'Shop Handmade Crochet Online — Bangladesh',
    description: 'Browse all handmade crochet creations — flowers, hair clips, keychains, bag charms, gajra and more. Prices in ৳, delivery all over Bangladesh.',
    alternates: { canonical: '/shop' },
  };
}

export default async function Shop({ searchParams }) {
  const sp = await searchParams;
  const q = (sp.q || '').toLowerCase();
  const cat = sp.category || '';
  const sort = sp.sort || 'new';

  let products = await dbList('products', { filter: { active: true } });
  const categories = [...new Set(products.map(p => p.category).filter(Boolean))];
  const emptyCat = cat && !products.some(p => p.category === cat);
  const settings = emptyCat ? await getSettings() : {};
  if (cat) products = products.filter(p => p.category === cat);
  if (q) products = products.filter(p => (p.name + ' ' + p.description + ' ' + p.category).toLowerCase().includes(q));
  if (sort === 'price-asc') products.sort((a, b) => effectivePrice(a) - effectivePrice(b));
  else if (sort === 'price-desc') products.sort((a, b) => effectivePrice(b) - effectivePrice(a));
  else if (sort === 'name') products.sort((a, b) => a.name.localeCompare(b.name));

  return (
    <div className="page-enter section" style={{ overflow: 'hidden' }}>
      <YarnBall className="float-a" size={76} style={{ top: 20, right: '3%' }} />
      <CrochetFlower className="float-b" size={56} style={{ top: 130, left: '2%' }} />
      <div className="container">
        <div className="section-head">
          <span className="script">the collection</span>
          <h2>Shop All Creations</h2>
          <p>{products.length} handmade {products.length === 1 ? 'piece' : 'pieces'}{cat ? ' in ' + cat : ''}</p>
        </div>
        <Suspense>
          <ShopToolbar categories={categories} />
        </Suspense>
        {products.length ? (
          <div className="grid-products">
            {products.map((p, i) => <Reveal key={p.id} delay={(i % 4) * 75}><ProductCard product={p} /></Reveal>)}
          </div>
        ) : emptyCat && !q ? (
          <Empty icon="needle" title={`${cat} — coming soon`}>
            This collection is still on the hook. Want something from it? Message us on Facebook and we'll crochet it for you.
            {settings.facebook_url && (
              <div style={{ marginTop: 14 }}>
                <a className="btn btn-sm" href={settings.facebook_url} target="_blank" rel="noopener">Request on Facebook</a>
              </div>
            )}
          </Empty>
        ) : (
          <Empty icon="needle" title="Nothing here yet">
            {q || cat ? 'Try a different search or category.' : 'New creations are being stitched — check back soon.'}
          </Empty>
        )}
      </div>
    </div>
  );
}