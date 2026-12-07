import { getSettings } from '@/lib/supabase';
import Reveal from '@/components/Reveal';
import { CrochetFlower } from '@/components/YarnDecor';
import { Icon } from '@/components/Icons';

export const metadata = { title: 'Contact', description: 'Message Yarn Whisper on Facebook, WhatsApp or email — custom crochet requests welcome.' };
export const revalidate = 60;

export default async function Contact() {
  const s = await getSettings();
  const fb = s.facebook_url || 'https://www.facebook.com/share/1AMDhES7zD/';
  return (
    <div className="page-enter section" style={{ overflow: 'hidden' }}>
      <CrochetFlower className="float-a" size={76} style={{ top: 40, right: '4%' }} />
      <div className="container prose">
        <div className="section-head">
          <span className="script">say hello</span>
          <h2>Contact Us</h2>
          <p>Questions, custom requests, or just want to talk yarn? We'd love to hear from you.</p>
        </div>
        <Reveal>
          <div className="cats" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))' }}>
            <a className="cat-tile" href={fb} target="_blank" rel="noopener">
              <span className="tile-icon"><Icon name="chat" size={26} /></span>
              <h3>Facebook</h3>
              <small>Message our page — fastest reply</small>
            </a>
            {s.whatsapp ? (
              <a className="cat-tile" href={'https://wa.me/' + s.whatsapp.replace(/\D/g, '')} target="_blank" rel="noopener">
                <span className="tile-icon"><Icon name="phone" size={26} /></span>
                <h3>WhatsApp</h3>
                <small>{s.whatsapp}</small>
              </a>
            ) : null}
            {s.contact_email ? (
              <a className="cat-tile" href={'mailto:' + s.contact_email}>
                <span className="tile-icon"><Icon name="mail" size={26} /></span>
                <h3>Email</h3>
                <small>{s.contact_email}</small>
              </a>
            ) : null}
            {s.instagram ? (
              <a className="cat-tile" href={s.instagram} target="_blank" rel="noopener">
                <span className="tile-icon"><Icon name="camera" size={26} /></span>
                <h3>Instagram</h3>
                <small>See our latest makes</small>
              </a>
            ) : null}
          </div>
          <div style={{ textAlign: 'center', marginTop: 36, color: '#8a6a52' }}>
            <p>For order updates, use the <a href="/track" style={{ color: 'var(--brown)', fontWeight: 800 }}>Track Order</a> page.</p>
            <p style={{ fontSize: '.9rem', marginTop: 6 }}>We usually reply within a few hours, every day 10am–10pm (BST).</p>
          </div>
        </Reveal>
      </div>
    </div>
  );
}