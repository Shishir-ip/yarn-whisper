import Link from 'next/link';
import { dbList } from '@/lib/supabase';
import Reveal from '@/components/Reveal';
import ProductCard from '@/components/ProductCard';
import { Icon } from '@/components/Icons';
import { YarnBall, CrochetFlower } from '@/components/YarnDecor';
import { effectivePrice, tk } from '@/lib/utils';
import { breadcrumbLd, faqLd } from '@/lib/seo';

export const revalidate = 300;

export const metadata = {
  title: { absolute: 'Crochet Flower Price in Bangladesh — Roses, Lilies, Gajra & Bouquets | Yarn Whisper' },
  description: 'Crochet flower prices in BD: single stems & hair flowers from ৳150, bouquets ৳850–৳1,200, gajra ৳550. Handmade, never wilts, delivery all over Bangladesh. See real prices.',
  alternates: { canonical: '/crochet-flower-price-in-bangladesh' },
  openGraph: {
    title: 'Crochet Flower Price in Bangladesh — Real Prices',
    description: 'Single stems, hair flowers, gajra and bouquets — current handmade crochet flower prices in BD.',
    images: ['/cover.jpg'],
  },
};

const FLOWER_CATS = ['Flowers', 'Hair Flowers', 'Gajra'];

export default async function FlowerPriceGuide() {
  const products = await dbList('products', { filter: { active: true } });
  const flowers = products.filter(p => FLOWER_CATS.includes(p.category));
  const prices = flowers.map(effectivePrice);
  const lo = prices.length ? Math.min(...prices) : 150;
  const hi = prices.length ? Math.max(...prices) : 1200;

  const faqs = [
    ['What is the price of a crochet flower in Bangladesh?',
      `At Yarn Whisper a single handmade crochet flower or hair flower starts around ${tk(lo)}, and full bouquets go up to ${tk(hi)}. The exact price of every design is listed in the table above — prices reflect the hours of handwork and the number of stems.`],
    ['How much is a crochet flower bouquet in BD?',
      'A handmade crochet bouquet typically costs ৳850–৳1,200 in Bangladesh depending on the number of stems, flower types and wrapping. Ours are made to order — you can choose the colours, and the bouquet never wilts.'],
    ['Are crochet flowers cheaper than fresh flowers?',
      'Per stem, a crochet flower costs more than a fresh one — but it lasts for years instead of days. A fresh bouquet wilts in a week; a crochet bouquet keeps its shape and colour indefinitely, which makes it better value as a keepsake gift.'],
    ['Can I order crochet flowers in custom colours?',
      'Yes — every flower can be crocheted in your chosen colours. Send a custom order request or message our Facebook page; we confirm the price and making time (usually 3–7 days) before starting.'],
    ['Do crochet flowers fade or get damaged?',
      'We use colourfast yarn, so colours stay bright. Keep them away from sharp objects and velcro, and if needed hand wash gently in cool water and dry flat in shade. With light care they stay beautiful for years.'],
  ];

  const jsonLd = [
    breadcrumbLd([['Home', '/'], ['Crochet Price Guide', '/crochet-price-in-bangladesh'], ['Flower Prices', '/crochet-flower-price-in-bangladesh']]),
    faqLd(faqs),
    {
      '@context': 'https://schema.org',
      '@type': 'Article',
      headline: 'Crochet Flower Price in Bangladesh — Roses, Lilies, Gajra & Bouquets',
      description: 'Current prices of handmade crochet flowers, hair flowers, gajra and bouquets in Bangladesh.',
      author: { '@type': 'Organization', name: 'Yarn Whisper' },
      publisher: { '@type': 'Organization', name: 'Yarn Whisper', logo: { '@type': 'ImageObject', url: 'https://yarn-whisper.vercel.app/logo.jpg' } },
      mainEntityOfPage: 'https://yarn-whisper.vercel.app/crochet-flower-price-in-bangladesh',
      image: 'https://yarn-whisper.vercel.app/cover.jpg',
      inLanguage: ['en', 'bn'],
    },
  ];

  return (
    <div className="page-enter section guide-page" style={{ overflow: 'hidden' }}>
      {jsonLd.map((ld, i) => <script key={i} type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />)}
      <CrochetFlower className="float-a" size={64} style={{ top: 20, right: '3%' }} />
      <YarnBall className="float-b" size={70} style={{ top: 260, left: '2%' }} />
      <div className="container prose" style={{ maxWidth: 860 }}>
        <p className="crumbs"><Link href="/">Home</Link> · <Link href="/crochet-price-in-bangladesh">Price Guide</Link> · <span>Flower Prices</span></p>
        <div className="section-head guide-head" style={{ textAlign: 'left' }}>
          <span className="script">flowers that never wilt</span>
          <h1 style={{ fontSize: 'clamp(1.7rem, 4vw, 2.4rem)' }}>Crochet Flower Price in Bangladesh</h1>
          <p>Roses, lilies, hair flowers, gajra &amp; bouquets — live prices from our handmade collection</p>
        </div>
        <Reveal>
          <p>
            A <strong>crochet flower</strong> is a bloom made entirely of yarn, stitched petal by petal — it looks like a fresh flower
            but never wilts. In Bangladesh, handmade crochet flower prices range from about <strong>{tk(lo)} for a single stem or hair
            flower</strong> to <strong>{tk(hi)} for a full bouquet</strong>. Below are the real, current prices of every flower piece we make.
          </p>

          <h2>Current crochet flower prices (BDT)</h2>
          <table className="price-table">
            <thead>
              <tr><th>Flower piece</th><th>Type</th><th>Price</th></tr>
            </thead>
            <tbody>
              {flowers.map(p => (
                <tr key={p.id}>
                  <td><Link href={'/product/' + p.slug}>{p.name}</Link></td>
                  <td>{p.category}</td>
                  <td>{tk(effectivePrice(p))}</td>
                </tr>
              ))}
            </tbody>
          </table>

          <h2>Single stem vs bouquet — which to choose?</h2>
          <ul>
            <li><strong>Single stem / hair flower ({tk(lo)}–৳300)</strong> — a small, affordable token: pin it to hair, gift it as a keepsake, or collect several into your own arrangement.</li>
            <li><strong>Gajra (around ৳550)</strong> — the classic hair garland look for weddings and holud, reusable for years unlike fresh gajra.</li>
            <li><strong>Full bouquet (৳850–৳1,200)</strong> — the statement gift for birthdays, anniversaries and Valentine&rsquo;s Day. Choose your colours; we crochet it to order in 3–7 days.</li>
          </ul>

          <h2>Why crochet flowers make better gifts</h2>
          <p>
            Fresh flowers wilt within a week. A crochet bouquet keeps its shape and colour for years — the recipient keeps it on a
            shelf, desk or bedside and remembers the occasion every time. Each petal is shaped by hand over hours of work, so no two
            bouquets are exactly alike. We use colourfast yarn, wire-free stems and secure finishes, and deliver anywhere in Bangladesh.
          </p>

          <h2 lang="bn">বাংলায় — ক্রোশেট ফুলের দাম</h2>
          <div lang="bn" className="bn-block">
            <p>
              বাংলাদেশে হাতে তৈরি ক্রোশেট ফুলের দাম <strong>৳{lo} থেকে ৳{hi}</strong> পর্যন্ত। একটি ফুল বা হেয়ার ফ্লাওয়ার সবচেয়ে কম দামে,
              আর পুরো তোড়ার দাম ফুলের সংখ্যা ও কাজের ওপর নির্ভর করে। ক্রোশেট ফুল কখনো শুকায় না — বছরের পর বছর একই রকম সুন্দর থাকে,
              তাই জন্মদিন, বিবাহবার্ষিকী বা ভ্যালেন্টাইনস ডে-র জন্য দারুণ উপহার।
            </p>
            <p>
              পছন্দের রঙে কাস্টম অর্ডার করা যায়। সারা বাংলাদেশে ডেলিভারি; বিকাশ/নগদ বা ক্যাশ অন ডেলিভারিতে পেমেন্ট। অর্ডার করতে নাম,
              ফোন নম্বর ও ঠিকানা দিন — আমরা ফোনে যোগাযোগ করে সব ঠিক করে নেব।
            </p>
          </div>

          <h2>Shop our handmade flowers</h2>
        </Reveal>
        <div className="grid-products" style={{ marginTop: 8 }}>
          {flowers.slice(0, 4).map((p, i) => <Reveal key={p.id} delay={i * 60}><ProductCard product={p} /></Reveal>)}
        </div>

        <div className="prose" style={{ marginTop: 32 }}><h2>Frequently asked questions</h2></div>
        {faqs.map(([q, a]) => (
          <details className="faq-item" key={q}>
            <summary>{q}</summary>
            <div className="a">{a}</div>
          </details>
        ))}

        <div className="guide-links">
          <Link href="/category/crochet-flowers" className="see-all">All crochet flowers <Icon name="arrowRight" size={15} /></Link>
          <Link href="/crochet-price-in-bangladesh" className="see-all">Full crochet price guide <Icon name="arrowRight" size={15} /></Link>
          <Link href="/custom-order" className="see-all">Custom bouquet request <Icon name="needle" size={15} /></Link>
        </div>
      </div>
    </div>
  );
}