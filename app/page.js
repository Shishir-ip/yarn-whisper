import Link from 'next/link';
import { dbList, getSettings } from '@/lib/supabase';
import { isScheduledLive } from '@/lib/utils';
import HeroCarousel from '@/components/HeroCarousel';
import ProductCard from '@/components/ProductCard';
import Reveal from '@/components/Reveal';
import Empty from '@/components/Empty';
import Testimonials from '@/components/Testimonials';
import RecentlyViewed from '@/components/RecentlyViewed';
import { Icon } from '@/components/Icons';
import { YarnBall, CrochetFlower, ThreadLine } from '@/components/YarnDecor';
import Img from '@/components/Img';
import { categorySlug } from '@/lib/seo';

export const revalidate = 60;

export const metadata = {
  title: { absolute: 'Yarn Whisper — Handmade Crochet Shop in Bangladesh | Flowers, Clips, Keychains' },
  description: 'Buy handmade crochet online in Bangladesh — flowers, hair clips, keychains, bag charms & gajra from ৳120. Real prices, nationwide delivery, custom orders welcome.',
  alternates: { canonical: '/' },
};

const CATS = [
  ['Flowers', 'flower'],
  ['Clips', 'bow'],
  ['Keychains', 'key'],
  ['Amigurumi', 'bear'],
  ['Home Decor', 'home'],
  ['Accessories', 'bag'],
];

export default async function Home() {
  const [allBanners, products, allCampaigns, settings] = await Promise.all([
    dbList('banners', { order: 'sort_order', asc: true, filter: { active: true } }),
    dbList('products', { filter: { active: true } }),
    dbList('campaigns', { filter: { active: true } }),
    getSettings(),
  ]);
  const banners = allBanners.filter(b => isScheduledLive(b));
  const campaigns = allCampaigns.filter(c => isScheduledLive(c));

  const byCat = new Map();
  for (const p of products) {
    const c = p.category || 'Other';
    if (!byCat.has(c)) byCat.set(c, []);
    byCat.get(c).push(p);
  }
  const known = CATS.map(([n]) => n);
  const ordered = [...known.filter(n => byCat.has(n)), ...[...byCat.keys()].filter(n => !known.includes(n))]
    .sort((a, b) => byCat.get(b).length - byCat.get(a).length);

  return (
    <div className="page-enter">
      <HeroCarousel banners={banners} heroTitle={settings.hero_title} heroSubtitle={settings.hero_subtitle} />

      {ordered.length > 0 && (
        <div className="container cat-strip">
          <nav className="cat-chips" aria-label="Shop by category">
            {ordered.map(name => {
              const meta = CATS.find(([n]) => n === name);
              return (
                <Link key={name} href={'/category/' + categorySlug(name)} className="cat-chip">
                  <Icon name={meta?.[1] || 'yarn'} size={16} />
                  {name}
                </Link>
              );
            })}
          </nav>
        </div>
      )}

      {campaigns.length > 0 && (
        <section className="section" style={{ paddingTop: 24, paddingBottom: 8 }}>
          <div className="container">
            {campaigns.slice(0, 2).map((c, i) => (
              <Reveal key={c.id} delay={i * 80}>
                <Link href={'/campaigns/' + c.slug} className="camp-card camp-wide">
                    <div className="img"><Img src={c.banner_image || '/cover.jpg'} alt={c.name} width={1696} height={624} sizes="(max-width: 720px) 100vw, 1180px" /></div>
                  <div className="camp-wide-body">
                    <div>
                      <span className="eyebrow">Limited collection</span>
                      <h3>{c.name}</h3>
                    </div>
                    <span className="btn btn-sm">Explore <Icon name="arrowRight" size={15} /></span>
                  </div>
                </Link>
              </Reveal>
            ))}
          </div>
        </section>
      )}

      {ordered.length ? ordered.map((name, ci) => {
        const list = byCat.get(name);
        const meta = CATS.find(([n]) => n === name);
        return (
          <section className="section cat-section" key={name}>
            {ci > 0 && <div className="stitch-divider" aria-hidden="true" style={{ marginBottom: 40 }} />}
            {ci === 0 && <YarnBall className="float-a" size={84} style={{ top: 0, right: '3%' }} />}
            {ci === 1 && <CrochetFlower className="float-b" size={60} style={{ bottom: 10, left: '2%' }} />}
            <div className="container">
              <Reveal className="cat-head">
                <h2><Icon name={meta?.[1] || 'yarn'} size={20} /> {name}</h2>
                <Link className="see-all" href={'/category/' + categorySlug(name)}>
                  See all{list.length > 4 ? ` (${list.length})` : ''} <Icon name="arrowRight" size={15} />
                </Link>
              </Reveal>
              <div className="prow">
                {list.slice(0, 4).map((p, i) => (
                  <Reveal key={p.id} delay={i * 80}><ProductCard product={p} /></Reveal>
                ))}
              </div>
            </div>
          </section>
        );
      }) : (
        <section className="section">
          <div className="container">
            <Empty icon="yarn" title="Fresh stitches coming soon">
              Our first collection is being crocheted right now. Check back shortly.
            </Empty>
          </div>
        </section>
      )}

      <ThreadLine />

      <Testimonials items={settings.testimonials} />

      <RecentlyViewed />

      <section className="home-note">
        <div className="container">
          <Reveal>
            <p>Every piece is crocheted by hand in Bangladesh — no two are exactly alike.</p>
            <div className="home-note-links">
              <Link href="/about" className="see-all">Read our story <Icon name="arrowRight" size={15} /></Link>
              <Link href="/custom-order" className="see-all">Request a custom piece <Icon name="needle" size={15} /></Link>
              <Link href="/crochet-price-in-bangladesh" className="see-all">Crochet price guide <Icon name="arrowRight" size={15} /></Link>
              <Link href="/crochet-gifts-under-500-bangladesh" className="see-all">Gifts under ৳500 <Icon name="arrowRight" size={15} /></Link>
            </div>
          </Reveal>
        </div>
      </section>
    </div>
  );
}