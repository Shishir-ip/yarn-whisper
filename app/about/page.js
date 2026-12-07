import Link from 'next/link';
import Reveal from '@/components/Reveal';
import { YarnBall, CrochetFlower, Hook, ThreadLine } from '@/components/YarnDecor';

export const metadata = { title: 'Our Story', description: 'Yarn Whisper began with a single hook and a ball of yarn — handmade crochet artistry from Bangladesh.' };
export const revalidate = 300;

export default function About() {
  return (
    <div className="page-enter section" style={{ overflow: 'hidden' }}>
      <YarnBall className="float-a" size={84} style={{ top: 40, right: '4%' }} />
      <CrochetFlower className="float-b" size={64} style={{ top: 300, left: '3%' }} />
      <Hook className="float-c" size={60} style={{ bottom: 80, right: '6%' }} />
      <div className="container prose">
        <div className="section-head">
          <span className="script">our story</span>
          <h2>The Whisper Behind the Yarn</h2>
        </div>
        <Reveal>
          <p>
            Yarn Whisper began quietly — with a single crochet hook, a ball of soft yarn,
            and the wish to make things that last. In a world of fast fashion and
            forgettable gifts, we chose the slow way: one stitch at a time.
          </p>
          <p>
            What started as flowers that never wilt grew into a little studio of handmade
            wonders — hair clips that make mornings sweeter, keychains that carry a smile
            in your pocket, amigurumi friends for shelves and desks, and cozy touches for
            your home.
          </p>
        </Reveal>
        <ThreadLine />
        <Reveal>
          <h2>What makes us different</h2>
          <ul>
            <li><strong>Truly handmade.</strong> Every piece is crocheted by hand, never machine-made. Tiny variations are the signature of a human touch.</li>
            <li><strong>Bespoke artistry.</strong> Want custom colours, a special size, or a piece designed just for you? Tell us when we call to confirm your order.</li>
            <li><strong>Quality yarn.</strong> We choose soft, durable, colour-fast yarns so your piece stays beautiful for years.</li>
            <li><strong>Made to order.</strong> Many pieces are crafted after you order, so your item is fresh off the hook.</li>
          </ul>
          <h2>How ordering works</h2>
          <p>
            Choose your piece, place your order with your name, phone number and address —
            and that's it. We'll contact you soon to confirm everything, arrange payment
            and delivery personally, and keep you updated. You can track your order status
            anytime right here on the website.
          </p>
          <div style={{ textAlign: 'center', marginTop: 30 }}>
            <Link href="/shop" className="btn">Explore the collection</Link>
          </div>
        </Reveal>
      </div>
    </div>
  );
}