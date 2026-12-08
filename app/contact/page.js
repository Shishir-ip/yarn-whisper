import { getSettings } from '@/lib/supabase';
import Reveal from '@/components/Reveal';
import { CrochetFlower } from '@/components/YarnDecor';
import { Icon } from '@/components/Icons';

export const metadata = { title: 'Contact', description: 'Message Yarn Whisper on Facebook, WhatsApp, Telegram or email — custom crochet requests welcome.' };
export const revalidate = 60;

export default async function Contact() {
  const s = await getSettings();
  const fb = s.facebook_url || 'https://www.facebook.com/share/1AMDhES7zD/';
  const channels = [
    { href: fb, icon: 'chat', title: 'Facebook', sub: 'Message our page — fastest reply', external: true },
    s.whatsapp ? { href: 'https://wa.me/' + s.whatsapp.replace(/\D/g, ''), icon: 'phone', title: 'WhatsApp', sub: s.whatsapp, external: true } : null,
    s.contact_email ? { href: 'mailto:' + s.contact_email, icon: 'mail', title: 'Email', sub: s.contact_email } : null,
    s.telegram_url ? { href: s.telegram_url, icon: 'send', title: 'Telegram', sub: 'Chat with us on Telegram', external: true } : null,
    s.instagram_url ? { href: s.instagram_url, icon: 'camera', title: 'Instagram', sub: 'See our latest makes', external: true } : null,
    s.other_url ? { href: s.other_url, icon: 'globe', title: s.other_label || 'More', sub: s.other_url.replace(/^https?:\/\//, '').slice(0, 40), external: true } : null,
  ].filter(Boolean);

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
            {channels.map(c => (
              <a key={c.title} className="cat-tile" href={c.href} {...(c.external ? { target: '_blank', rel: 'noopener' } : {})}>
                <span className="tile-icon"><Icon name={c.icon} size={26} /></span>
                <h3>{c.title}</h3>
                <small>{c.sub}</small>
              </a>
            ))}
            <a className="cat-tile highlight" href="/custom-order">
              <span className="tile-icon"><Icon name="needle" size={26} /></span>
              <h3>Custom Order</h3>
              <small>Describe your dream piece — we'll crochet it</small>
            </a>
          </div>
          <div style={{ textAlign: 'center', marginTop: 36, color: '#8a6a52' }}>
            <p>For order updates, use the <a href="/track" style={{ color: 'var(--brown)', fontWeight: 800 }}>Track Order</a> page.</p>
            <p style={{ fontSize: '.9rem', marginTop: 6 }}>{s.contact_hours || 'We usually reply within a few hours, every day 10am–10pm (BST).'}</p>
          </div>
        </Reveal>
      </div>
    </div>
  );
}
