import Reveal from '@/components/Reveal';
import { YarnBall } from '@/components/YarnDecor';
import { faqLd } from '@/lib/seo';

export const metadata = { title: 'FAQ & Policies', description: 'Ordering, payment, delivery, custom requests and care — everything about buying handmade crochet from Yarn Whisper.' };
export const revalidate = 300;

const FAQS = [
  ['How do I place an order?', 'Add items to your cart, go to checkout, and enter your name, phone number and delivery address. No account or online payment needed — we will contact you soon to confirm your order, payment and delivery.'],
  ['How do I pay?', 'Payment is arranged personally when we contact you after your order (bKash, Nagad or cash on delivery where available). Nothing is charged on the website.'],
  ['How long does delivery take?', 'Ready-made pieces ship within 1–2 days. Made-to-order pieces take 3–7 days to crochet before shipping. Delivery times depend on your location in Bangladesh; we will give you an estimate when we call.'],
  ['Can I track my order?', 'Yes! Use the Track Order page with your order number (like YW-ABC123). The status updates as we confirm, craft, ship and deliver your piece.'],
  ['Can I request custom colours or designs?', 'Absolutely — bespoke is our speciality. Mention it in the order note or message our Facebook page, and we will make it just for you.'],
  ['Are the products really handmade?', 'Every single one. Each piece is crocheted by hand with care, so tiny variations are natural and make your item one of a kind.'],
  ['How do I care for my crochet piece?', 'Hand wash gently in cool water with mild soap, press out water with a towel (do not wring), and dry flat in shade. Keep away from sharp objects and velcro.'],
  ['What is your return policy?', 'Since pieces are handmade and often made to order, we accept returns only for damaged or incorrect items — contact us within 48 hours of delivery with photos and we will make it right.'],
  ['Do you deliver outside Bangladesh?', 'Currently we deliver within Bangladesh only. International shipping may be arranged case by case — message us on Facebook.'],
];

export default function FAQ() {
  return (
    <div className="page-enter section" style={{ overflow: 'hidden' }}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqLd(FAQS)) }} />
      <YarnBall className="float-b" size={70} style={{ top: 40, right: '3%' }} />
      <div className="container prose">
        <div className="section-head">
          <span className="script">good to know</span>
          <h2>FAQ & Policies</h2>
        </div>
        <Reveal>
          {FAQS.map(([q, a]) => (
            <details className="faq-item" key={q}>
              <summary>{q}</summary>
              <div className="a">{a}</div>
            </details>
          ))}
        </Reveal>
      </div>
    </div>
  );
}