import Link from 'next/link';
import { dbList, getSettings } from '@/lib/supabase';
import HeroCarousel from '@/components/HeroCarousel';
import ProductCard from '@/components/ProductCard';
import Reveal from '@/components/Reveal';
import { YarnBall, CrochetFlower, ThreadLine, Hook } from '@/components/YarnDecor';

const CATS = [
  ['Flowers', '🌸', 'Everlasting blooms'],
  ['Clips', '🎀', 'Pretty hair accessories'],
  ['Keychains', '🔑', 'Tiny everyday charms'],
  ['Amigurumi', '🧸', 'Cuddly little friends'],
  ['Home Decor', '🏡', 'Cozy handmade touches'],
  ['Accessories', '👜', 'Bags, coasters & more'],
];

export default async function Home() {
  const [banners, products, campaigns, settings] = await Promise.all([
    dbList('banners', { order: 'sort_order', asc: true, filter: { active: true } }),
    dbList('products', { filter: { active: true } }),
    dbList('campaigns', { filter: { active: true } }),
    getSettings(),
  ]);
  const featured = products.filter(p => p.featured).slice(0, 8);
  const showcase = (featured.length ? featured : products).slice(0, 8);
  const newest = products.slice(0, 4);

  return (
    <div className="page-enter">
      <HeroCarousel banners={banners} heroTitle={settings.hero_title} heroSubtitle={settings.hero_subtitle} />

      <div className="marquee" aria-hidden="true">
        <div className="marquee-track">
          {[0, 1].map(k => (
            <span key={k}>
              Handmade with love 🧶 &nbsp;·&nbsp; Everlasting crochet flowers 🌸 &nbsp;·&nbsp; Cute clips & keychains 🎀 &nbsp;·&nbsp; Made just for you ✨ &nbsp;·&nbsp; Delivery all over Bangladesh 🇧🇩 &nbsp;·&nbsp;
            </span>
          ))}
        </div>
      </div>

      <section className="section" style={{ overflow: 'hidden' }}>
        <YarnBall className="float-a" size={90} style={{ top: 30, right: '4%' }} />
        <CrochetFlower className="float-b" size={64} style={{ bottom: 40, left: '3%' }} />
        <div className="container">
          <Reveal className="section-head">
            <span className="script">stitched with love</span>
            <h2>Shop by Category</h2>
            <hr className="stitch" style={{ marginTop: 14 }} />
          </Reveal>
          <div className="cats">
            {CATS.map(([name, emoji, sub], i) => (
              <Reveal key={name} delay={i * 70}>
                <Link href={'/shop?category=' + encodeURIComponent(name)} className="cat-tile" style={{ display: 'block' }}>
                  <span className="emoji">{emoji}</span>
                  <h3>{name}</h3>
                  <small>{sub}</small>
                </Link>
              </Reveal>
            ))}
          </div>
          <div className="swipe-hint">swipe to explore →</div>
        </div>
      </section>

      <ThreadLine />

      <section className="section" style={{ overflow: 'hidden' }}>
        <Hook className="float-c" size={70} style={{ top: 60, left: '2%' }} />
        <div className="container">
          <Reveal className="section-head">
            <span className="script">our favourites</span>
            <h2>Featured Creations</h2>
            <p>Each piece is crocheted by hand — no two are exactly alike.</p>
          </Reveal>
          {showcase.length ? (
            <div className="grid-products">
              {showcase.map((p, i) => <Reveal key={p.id} delay={(i % 4) * 80}><ProductCard product={p} /></Reveal>)}
            </div>
          ) : (
            <div className="empty">
              <span className="big">🧶</span>
              <h3>Fresh stitches coming soon</h3>
              <p>Our first collection is being crocheted right now. Check back shortly!</p>
            </div>
          )}
          <div style={{ textAlign: 'center', marginTop: 36 }}>
            <Link href="/shop" className="btn btn-outline">View All Creations →</Link>
          </div>
        </div>
      </section>

      {campaigns.length > 0 && (
        <section className="section" style={{ background: 'var(--cream-2)', overflow: 'hidden' }}>
          <YarnBall className="float-b" size={70} color="#7b4a2d" style={{ top: 40, right: '3%' }} />
          <div className="container">
            <Reveal className="section-head">
              <span className="script">limited collections</span>
              <h2>Live Campaigns</h2>
            </Reveal>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 24 }}>
              {campaigns.slice(0, 3).map((c, i) => (
                <Reveal key={c.id} delay={i * 90}>
                  <Link href={'/campaigns/' + c.slug} className="camp-card" style={{ display: 'block' }}>
                    <div className="img"><img src={c.banner_image || '/cover.jpg'} alt={c.name} loading="lazy" /></div>
                    <div className="body">
                      <h3>{c.name}</h3>
                      <p style={{ color: '#8a6a52', fontSize: '.92rem', margin: '6px 0 12px' }}>{(c.description || '').slice(0, 90)}</p>
                      <span className="btn btn-sm">Explore Collection</span>
                    </div>
                  </Link>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="section" style={{ overflow: 'hidden' }}>
        <CrochetFlower className="float-a" size={80} style={{ top: 50, right: '5%' }} />
        <YarnBall className="float-c" size={60} style={{ bottom: 30, left: '4%' }} color="#c89b7b" />
        <div className="container" style={{ textAlign: 'center', maxWidth: 720 }}>
          <Reveal>
            <span className="script" style={{ fontSize: '2rem' }}>our story</span>
            <h2 style={{ fontSize: 'clamp(1.7rem, 4vw, 2.4rem)', margin: '8px 0 16px' }}>
              Every whisper of yarn becomes something you'll keep forever
            </h2>
            <p style={{ color: '#6d4c35', marginBottom: 26 }}>
              Yarn Whisper began with a single hook and a ball of yarn. Today we craft
              everlasting flowers that never wilt, clips that make mornings sweeter, and
              tiny companions that live on your keys. Made slowly, made carefully, made for you.
            </p>
            <Link href="/about" className="btn">Read Our Story</Link>
          </Reveal>
        </div>
      </section>

      {newest.length > 0 && (
        <section className="section" style={{ paddingTop: 0 }}>
          <div className="container">
            <Reveal className="section-head">
              <span className="script">fresh off the hook</span>
              <h2>New Arrivals</h2>
            </Reveal>
            <div className="grid-products">
              {newest.map((p, i) => <Reveal key={p.id} delay={i * 80}><ProductCard product={p} /></Reveal>)}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}