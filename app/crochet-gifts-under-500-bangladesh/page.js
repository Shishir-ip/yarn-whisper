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
  title: { absolute: 'Best Handmade Crochet Gifts in Bangladesh — Under ৳500 | Yarn Whisper' },
  description: 'Handmade crochet gift ideas in Bangladesh under ৳500: keychains, bag charms, hair clips & flowers for birthdays, anniversaries and friendship days. Real prices, nationwide delivery.',
  alternates: { canonical: '/crochet-gifts-under-500-bangladesh' },
  openGraph: {
    title: 'Best Handmade Crochet Gifts in Bangladesh — Under ৳500',
    description: 'Affordable handmade crochet gifts with real prices — keychains, charms, clips and flowers, delivered anywhere in Bangladesh.',
    images: ['/cover.jpg'],
  },
};

export default async function GiftGuide() {
  const products = await dbList('products', { filter: { active: true } });
  const gifts = products.filter(p => effectivePrice(p) <= 500).sort((a, b) => effectivePrice(a) - effectivePrice(b));
  const lo = gifts.length ? effectivePrice(gifts[0]) : 120;

  const faqs = [
    ['What is a good handmade gift under ৳500 in Bangladesh?',
      `Crochet keychains, bag charms and hair clips make genuinely handmade gifts from ${tk(lo)} to ৳500. They are personal, lasting and affordable — unlike plastic trinkets, each one is stitched by hand and keeps its look for years.`],
    ['Are crochet gifts suitable for birthdays and anniversaries?',
      'Yes — a crochet flower or bouquet is a popular alternative to fresh flowers because it never wilts. For small budgets, a keychain or charm with the recipient\u2019s favourite character or colour is a thoughtful, personal gift.'],
    ['Can I get a gift wrapped or personalised?',
      'We can crochet pieces in the recipient\u2019s favourite colours and add a small handwritten note on request — mention it in the order note. Custom designs are also possible through our custom order form.'],
    ['How fast can I receive a gift order?',
      'Ready-made pieces ship within 1–2 days and deliver anywhere in Bangladesh; made-to-order pieces take 3–7 days to crochet first. Order early for fixed dates like birthdays or Valentine\u2019s Day.'],
  ];

  const jsonLd = [
    breadcrumbLd([['Home', '/'], ['Gift Guide', '/crochet-gifts-under-500-bangladesh']]),
    faqLd(faqs),
    {
      '@context': 'https://schema.org',
      '@type': 'Article',
      headline: 'Best Handmade Crochet Gifts in Bangladesh — Under ৳500',
      description: 'Affordable handmade crochet gift ideas with real prices for birthdays, anniversaries and friendship days in Bangladesh.',
      author: { '@type': 'Organization', name: 'Yarn Whisper' },
      publisher: { '@type': 'Organization', name: 'Yarn Whisper', logo: { '@type': 'ImageObject', url: 'https://yarn-whisper.vercel.app/logo.jpg' } },
      mainEntityOfPage: 'https://yarn-whisper.vercel.app/crochet-gifts-under-500-bangladesh',
      image: 'https://yarn-whisper.vercel.app/cover.jpg',
      inLanguage: ['en', 'bn'],
    },
  ];

  return (
    <div className="page-enter section guide-page" style={{ overflow: 'hidden' }}>
      {jsonLd.map((ld, i) => <script key={i} type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />)}
      <YarnBall className="float-a" size={72} style={{ top: 20, right: '3%' }} />
      <CrochetFlower className="float-b" size={54} style={{ top: 240, left: '2%' }} />
      <div className="container prose" style={{ maxWidth: 860 }}>
        <p className="crumbs"><Link href="/">Home</Link> · <span>Gift Guide</span></p>
        <div className="section-head guide-head" style={{ textAlign: 'left' }}>
          <span className="script">small gifts, big smiles</span>
          <h1 style={{ fontSize: 'clamp(1.7rem, 4vw, 2.4rem)' }}>Handmade Crochet Gifts in Bangladesh — Under ৳500</h1>
          <p>{gifts.length} genuinely handmade gift ideas with real prices, from {tk(lo)}</p>
        </div>
        <Reveal>
          <p>
            Finding a gift that feels personal without costing a lot is hard. <strong>Handmade crochet</strong> solves it: every piece
            below is stitched by hand in Bangladesh, costs <strong>৳500 or less</strong>, and lasts for years — a keychain on a best
            friend&rsquo;s bag, a flower on a desk, a clip in someone&rsquo;s hair. These are the gifts people keep.
          </p>

          <h2>Gift ideas by occasion</h2>
          <ul>
            <li><strong>Birthdays</strong> — a crochet keychain of their favourite character, or a single everlasting rose that never wilts.</li>
            <li><strong>Friendship day / return gifts</strong> — bag charms and clips are affordable enough to gift several at once; message us for matching colours.</li>
            <li><strong>Anniversaries &amp; Valentine&rsquo;s Day</strong> — a crochet flower or hair flower; step up to a full bouquet if the budget allows.</li>
            <li><strong>New baby / baby shower</strong> — soft crochet booties with bow colour options, made with gentle yarn.</li>
            <li><strong>Just because</strong> — a sunflower charm or daisy keychain: small, cheerful and genuinely handmade.</li>
          </ul>

          <h2>Why handmade beats store-bought</h2>
          <p>
            A factory gift is one of thousands; a crochet piece is one of one. Tiny stitch variations make it unique, the yarn is
            colourfast so it stays bright, and the recipient can see the hours of handwork in it. That is what makes a small gift
            feel big — and why crochet gifts are remembered long after the occasion.
          </p>

          <h2 lang="bn">বাংলায় — ৳৫০০-এর মধ্যে হাতে তৈরি উপহার</h2>
          <div lang="bn" className="bn-block">
            <p>
              ৳৫০০-এর মধ্যে সত্যিকারের হাতে তৈরি উপহার খুঁজছেন? ক্রোশেট কিচেইন, ব্যাগ চার্ম, হেয়ার ক্লিপ আর ফুল — প্রতিটি জিনিস হাতে
              বোনা, বছরের পর বছর টিকে থাকে। জন্মদিন, বন্ধু দিবস বা বিবাহবার্ষিকীর জন্য দারুণ উপহার। পছন্দের রঙে বানিয়ে দেওয়া যায়,
              সারা বাংলাদেশে ডেলিভারি। অর্ডার করতে নাম, ফোন নম্বর ও ঠিকানা দিন — আমরা ফোনে যোগাযোগ করে পেমেন্ট ঠিক করি।
            </p>
          </div>

          <h2>Shop gifts under ৳500</h2>
        </Reveal>
        <div className="grid-products" style={{ marginTop: 8 }}>
          {gifts.map((p, i) => <Reveal key={p.id} delay={(i % 4) * 60}><ProductCard product={p} /></Reveal>)}
        </div>

        <div className="prose" style={{ marginTop: 32 }}><h2>Frequently asked questions</h2></div>
        {faqs.map(([q, a]) => (
          <details className="faq-item" key={q}>
            <summary>{q}</summary>
            <div className="a">{a}</div>
          </details>
        ))}

        <div className="guide-links">
          <Link href="/crochet-price-in-bangladesh" className="see-all">Full crochet price guide <Icon name="arrowRight" size={15} /></Link>
          <Link href="/crochet-flower-price-in-bangladesh" className="see-all">Flower price guide <Icon name="arrowRight" size={15} /></Link>
          <Link href="/custom-order" className="see-all">Request a custom gift <Icon name="needle" size={15} /></Link>
        </div>
      </div>
    </div>
  );
}