import Link from 'next/link';
import { dbList } from '@/lib/supabase';
import Reveal from '@/components/Reveal';
import { Icon } from '@/components/Icons';
import { YarnBall, CrochetFlower } from '@/components/YarnDecor';
import { effectivePrice, tk } from '@/lib/utils';
import { categorySeo, categorySlug, breadcrumbLd, faqLd } from '@/lib/seo';

export const revalidate = 300;

export const metadata = {
  title: { absolute: 'Crochet Products Price in Bangladesh — 2026 Price Guide | Yarn Whisper' },
  description: 'Complete crochet price guide for Bangladesh: handmade flowers ৳150–৳1,200, keychains ৳250–৳300, hair clips ৳120–৳330, bag charms, gajra & more. Real prices, nationwide delivery.',
  alternates: { canonical: '/crochet-price-in-bangladesh' },
  openGraph: {
    title: 'Crochet Products Price in Bangladesh — 2026 Price Guide',
    description: 'Real prices of handmade crochet flowers, keychains, hair clips, bag charms and more in Bangladesh.',
    images: ['/cover.jpg'],
  },
};

export default async function PriceGuide() {
  const products = await dbList('products', { filter: { active: true } });
  const byCat = new Map();
  for (const p of products) {
    const c = p.category || 'Other';
    if (!byCat.has(c)) byCat.set(c, []);
    byCat.get(c).push(p);
  }
  const rows = [...byCat.entries()]
    .map(([name, list]) => {
      const prices = list.map(effectivePrice);
      return { name, list, min: Math.min(...prices), max: Math.max(...prices), seo: categorySeo(name) };
    })
    .sort((a, b) => b.list.length - a.list.length);
  const allPrices = products.map(effectivePrice);
  const lo = allPrices.length ? Math.min(...allPrices) : 120;
  const hi = allPrices.length ? Math.max(...allPrices) : 1500;

  const faqs = [
    ['What is the price of crochet products in Bangladesh?',
      `Handmade crochet prices in Bangladesh typically range from ${tk(lo)} for small clips and keychains to ${tk(hi)} for bouquets and home decor. At Yarn Whisper every price is listed openly on each product — no hidden charges. The table above shows the current price range of every category.`],
    ['How much does a crochet flower cost in BD?',
      'A single crochet flower stem or hair flower starts around ৳150, while a full handmade crochet bouquet costs around ৳850–৳1,200 depending on the number of stems and detail. See our dedicated crochet flower price guide for the full breakdown.'],
    ['Why are handmade crochet items more expensive than machine-made ones?',
      'Every piece is crocheted by hand, stitch by stitch — a keychain takes 1–2 hours, a bouquet 6–12 hours. You are paying for skilled handwork, quality colourfast yarn and a piece that is genuinely one of a kind, not a factory copy.'],
    ['Where can I buy handmade crochet online in Bangladesh?',
      'You can order directly from yarn-whisper.vercel.app — browse the shop, add to cart, and check out with your name, phone and address. We deliver all over Bangladesh and contact you to arrange payment (bKash, Nagad or cash on delivery where available).'],
    ['Do you deliver outside Dhaka?',
      'Yes — we deliver nationwide through courier. Delivery charge depends on your location and is confirmed when we call you after the order. Ready pieces ship in 1–2 days; made-to-order pieces take 3–7 days to crochet first.'],
    ['Can I order a custom crochet design?',
      'Absolutely. Use the Custom Order page with a description or photo link, or message our Facebook page. We will confirm the price and making time before starting — custom work is our speciality.'],
  ];

  const jsonLd = [
    breadcrumbLd([['Home', '/'], ['Crochet Price Guide', '/crochet-price-in-bangladesh']]),
    faqLd(faqs),
    {
      '@context': 'https://schema.org',
      '@type': 'Article',
      headline: 'Crochet Products Price in Bangladesh — 2026 Price Guide',
      description: 'Current prices of handmade crochet flowers, keychains, hair clips, bag charms, gajra and more in Bangladesh.',
      author: { '@type': 'Organization', name: 'Yarn Whisper' },
      publisher: { '@type': 'Organization', name: 'Yarn Whisper', logo: { '@type': 'ImageObject', url: 'https://yarn-whisper.vercel.app/logo.jpg' } },
      mainEntityOfPage: 'https://yarn-whisper.vercel.app/crochet-price-in-bangladesh',
      image: 'https://yarn-whisper.vercel.app/cover.jpg',
      inLanguage: ['en', 'bn'],
    },
  ];

  return (
    <div className="page-enter section guide-page" style={{ overflow: 'hidden' }}>
      {jsonLd.map((ld, i) => <script key={i} type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />)}
      <YarnBall className="float-a" size={76} style={{ top: 20, right: '3%' }} />
      <CrochetFlower className="float-b" size={54} style={{ top: 200, left: '2%' }} />
      <div className="container prose" style={{ maxWidth: 860 }}>
        <p className="crumbs"><Link href="/">Home</Link> · <span>Crochet Price Guide</span></p>
        <div className="section-head guide-head" style={{ textAlign: 'left' }}>
          <span className="script">real prices, no surprises</span>
          <h1 style={{ fontSize: 'clamp(1.7rem, 4vw, 2.4rem)' }}>Crochet Products Price in Bangladesh</h1>
          <p>A live price guide to handmade crochet — updated from our current collection</p>
        </div>
        <Reveal>
          <p>
            Searching for <strong>crochet product prices in Bangladesh</strong>? This guide lists the real, current prices of every
            handmade piece we make — flowers, keychains, hair clips, bag charms, gajra and more. Everything is crocheted by hand
            in Bangladesh, and every price below comes straight from our live shop, so what you see is what you pay.
          </p>
          <p>
            Overall, handmade crochet at Yarn Whisper ranges from <strong>{tk(lo)} to {tk(hi)}</strong>. Small pieces like clips and
            keychains are the most affordable; bouquets, wearables and decor cost more because they take days of handwork.
          </p>

          <h2>Crochet price list by category (BDT)</h2>
          <table className="price-table">
            <thead>
              <tr><th>Category</th><th>Price range</th><th>Pieces</th></tr>
            </thead>
            <tbody>
              {rows.map(r => (
                <tr key={r.name}>
                  <td><Link href={'/category/' + categorySlug(r.name)}>{r.seo.label}</Link></td>
                  <td>{r.min === r.max ? tk(r.min) : `${tk(r.min)} – ${tk(r.max)}`}</td>
                  <td>{r.list.length}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p style={{ fontSize: '.9rem' }}>Tap any category to see every design with its exact price and photos.</p>

          <h2>What decides the price of handmade crochet?</h2>
          <ul>
            <li><strong>Hours of handwork</strong> — a keychain takes 1–2 hours; a full bouquet 6–12 hours. Hand time is the biggest cost.</li>
            <li><strong>Yarn quality</strong> — we use soft, colourfast yarn that keeps its colour after washing, not the cheapest thread.</li>
            <li><strong>Detail &amp; size</strong> — layered petals, wire-free stems and lined finishes add stitches and time.</li>
            <li><strong>Custom requests</strong> — bespoke colours and designs are priced individually before we start.</li>
          </ul>

          <h2>Delivery &amp; payment</h2>
          <p>
            We deliver <strong>all over Bangladesh</strong>. Order on the website with your name, phone and address — no online payment
            needed. We contact you to confirm the order and arrange payment via bKash, Nagad or cash on delivery where available.
            Ready pieces ship within 1–2 days; made-to-order pieces take 3–7 days to crochet before shipping.
          </p>

          <h2 lang="bn">বাংলায় সংক্ষেপে — ক্রোশেট পণ্যের দাম</h2>
          <div lang="bn" className="bn-block">
            <p>
              বাংলাদেশে হাতে তৈরি ক্রোশেট পণ্যের দাম সাধারণত <strong>৳{lo} থেকে ৳{hi}</strong> পর্যন্ত। ছোট হেয়ার ক্লিপ ও কিচেইন সবচেয়ে
              কম দামে পাওয়া যায়; ফুলের তোড়া, গাজরা ও ঘর সাজানোর বড় জিনিসের দাম বেশি, কারণ সেগুলোতে কয়েক দিনের হাতের কাজ লাগে।
            </p>
            <p>
              আমাদের প্রতিটি পণ্য হাতে বোনা, রঙ পাকা সুতা দিয়ে তৈরি। অর্ডার করতে নাম, ফোন নম্বর ও ঠিকানা দিন — আমরা ফোনে যোগাযোগ করে
              বিকাশ/নগদ বা ক্যাশ অন ডেলিভারিতে পেমেন্ট ঠিক করি। সারা বাংলাদেশে ডেলিভারি আছে। কাস্টম ডিজাইনও করা যায়।
            </p>
          </div>

          <h2>Frequently asked questions</h2>
        </Reveal>
        {faqs.map(([q, a]) => (
          <details className="faq-item" key={q}>
            <summary>{q}</summary>
            <div className="a">{a}</div>
          </details>
        ))}

        <div className="guide-links">
          <Link href="/crochet-flower-price-in-bangladesh" className="see-all">Crochet flower price guide <Icon name="arrowRight" size={15} /></Link>
          <Link href="/shop" className="see-all">Shop all creations <Icon name="arrowRight" size={15} /></Link>
          <Link href="/custom-order" className="see-all">Request a custom piece <Icon name="needle" size={15} /></Link>
        </div>
      </div>
    </div>
  );
}