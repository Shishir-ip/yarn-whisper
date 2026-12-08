'use client';
import { useEffect, useState } from 'react';
import { adm } from '@/components/AdminBits';
import { useCart } from '@/components/CartContext';
import { Icon } from '@/components/Icons';
import Empty from '@/components/Empty';

const SITE_FIELDS = [
  ['announcement', 'Announcement bar (top of website)'],
  ['hero_title', 'Default hero title'],
  ['hero_subtitle', 'Default hero subtitle'],
  ['delivery_note', 'Delivery note'],
];

const CONTACT_FIELDS = [
  ['facebook_url', 'Facebook page link'],
  ['whatsapp', 'WhatsApp number (e.g. 8801XXXXXXXXX)'],
  ['contact_email', 'Contact email'],
  ['telegram_url', 'Telegram link (e.g. https://t.me/yourname)'],
  ['instagram_url', 'Instagram link'],
  ['other_label', 'Other link — label (e.g. TikTok, YouTube)'],
  ['other_url', 'Other link — URL'],
  ['contact_hours', 'Reply hours text (shown on Contact page)'],
];

function Section({ title, hint, children }) {
  return (
    <div className="adm-form">
      <h3>{title}</h3>
      {hint && <p style={{ color: '#97765c', fontSize: '.92rem', marginBottom: 16 }}>{hint}</p>}
      {children}
    </div>
  );
}

export default function AdminSettings() {
  const { toast } = useCart();
  const [s, setS] = useState(null);
  const [busy, setBusy] = useState('');
  const [tgBusy, setTgBusy] = useState(false);
  const [testi, setTesti] = useState([]);

  useEffect(() => {
    adm('settings').then(d => {
      setS(d);
      setTesti(Array.isArray(d.testimonials) ? d.testimonials : []);
    }).catch(e => toast(e.message));
  }, []);

  const saveKeys = async (keys, label) => {
    setBusy(label);
    try {
      const body = {};
      for (const k of keys) body[k] = s[k] || '';
      await adm('settings', { method: 'PUT', body });
      toast(label + ' saved ✓');
    } catch (e) { toast(e.message); }
    finally { setBusy(''); }
  };

  const saveTestimonials = async () => {
    setBusy('testimonials');
    try {
      await adm('settings', { method: 'PUT', body: { testimonials: testi.filter(t => (t.text || '').trim()) } });
      toast('Testimonials saved ✓');
    } catch (e) { toast(e.message); }
    finally { setBusy(''); }
  };

  const setT = (i, k, v) => setTesti(list => list.map((t, j) => j === i ? { ...t, [k]: v } : t));

  const connectTelegram = async () => {
    if (!s.telegram_bot_token) { toast('Paste your bot token from @BotFather first'); return; }
    setTgBusy(true);
    try {
      const r = await adm('telegram/setup', { method: 'POST', body: { token: s.telegram_bot_token, chat_id: s.telegram_chat_id || '' } });
      if (r.webhook?.ok) toast('Telegram webhook connected ✓');
      else toast('Webhook failed: ' + (r.webhook?.description || 'unknown'));
      if (r.test && !r.test.ok) toast('Could not message chat — send /start to your bot first');
      adm('settings').then(setS);
    } catch (e) { toast(e.message); }
    finally { setTgBusy(false); }
  };

  const testTelegram = async () => {
    try {
      const r = await adm('telegram/test', { method: 'POST' });
      toast(r.ok ? 'Test message sent ✓' : r.skipped ? 'Add token + chat ID first' : 'Failed: ' + (r.description || r.error));
    } catch (e) { toast(e.message); }
  };

  if (!s) return <Empty icon="settings" title="Loading…" />;

  return (
    <>
      <div className="admin-head"><h1>Settings</h1></div>

      <Section title="Website">
        <div className="form-grid">
          {SITE_FIELDS.map(([k, label]) => (
            <div className="field" key={k}>
              <label>{label}</label>
              <input value={s[k] || ''} onChange={e => setS({ ...s, [k]: e.target.value })} />
            </div>
          ))}
        </div>
        <button className="btn" disabled={busy === 'Website'} onClick={() => saveKeys(SITE_FIELDS.map(([k]) => k), 'Website')}>
          {busy === 'Website' ? 'Saving…' : 'Save Website Settings'}
        </button>
      </Section>

      <Section title="Contact & Social" hint="These fill the Contact page and footer automatically. Leave a field empty to hide that channel.">
        <div className="form-grid">
          {CONTACT_FIELDS.map(([k, label]) => (
            <div className="field" key={k}>
              <label>{label}</label>
              <input value={s[k] || ''} onChange={e => setS({ ...s, [k]: e.target.value })} />
            </div>
          ))}
        </div>
        <button className="btn" disabled={busy === 'Contact'} onClick={() => saveKeys(CONTACT_FIELDS.map(([k]) => k), 'Contact')}>
          {busy === 'Contact' ? 'Saving…' : 'Save Contact Info'}
        </button>
      </Section>

      <Section title="Customer Testimonials" hint="Shown on the home page as social proof. Add real reviews from your Facebook messages — name, stars and a short quote.">
        {testi.length === 0 && <p className="hint" style={{ marginBottom: 12 }}>No testimonials yet — add your first happy customer below.</p>}
        <div style={{ display: 'grid', gap: 12 }}>
          {testi.map((t, i) => (
            <div key={i} className="testi-edit-row">
              <div className="testi-edit-top">
                <input value={t.name || ''} onChange={e => setT(i, 'name', e.target.value)} placeholder="Customer name (e.g. Nusrat J.)" />
                <select value={t.rating || 5} onChange={e => setT(i, 'rating', Number(e.target.value))} aria-label="Stars">
                  {[5, 4, 3, 2, 1].map(n => <option key={n} value={n}>{n} star{n > 1 ? 's' : ''}</option>)}
                </select>
                <button className="btn btn-danger btn-sm" onClick={() => setTesti(list => list.filter((_, j) => j !== i))} aria-label="Remove testimonial">
                  <Icon name="trash" size={14} />
                </button>
              </div>
              <textarea value={t.text || ''} onChange={e => setT(i, 'text', e.target.value)} placeholder="“The roses look so real, my mother loved them!”" style={{ minHeight: 60 }} />
            </div>
          ))}
        </div>
        <div style={{ display: 'flex', gap: 10, marginTop: 14, flexWrap: 'wrap' }}>
          <button className="btn btn-ghost btn-sm" disabled={testi.length >= 8} onClick={() => setTesti(list => [...list, { name: '', text: '', rating: 5 }])}>
            <Icon name="plus" size={15} /> Add Testimonial
          </button>
          <button className="btn" disabled={busy === 'testimonials'} onClick={saveTestimonials}>
            {busy === 'testimonials' ? 'Saving…' : 'Save Testimonials'}
          </button>
        </div>
      </Section>

      <Section title="Telegram Bot" hint="Get orders instantly on Telegram and control the store with bot commands. Create a bot with @BotFather, paste the token below, then send /start to your bot — the chat connects automatically.">
        <div className="form-grid">
          <div className="field"><label>Bot token</label>
            <input value={s.telegram_bot_token || ''} onChange={e => setS({ ...s, telegram_bot_token: e.target.value })} placeholder="123456789:AA…" />
          </div>
          <div className="field"><label>Chat ID (auto-filled after /start)</label>
            <input value={s.telegram_chat_id || ''} onChange={e => setS({ ...s, telegram_chat_id: e.target.value })} placeholder="send /start to the bot" />
          </div>
        </div>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <button className="btn" disabled={tgBusy} onClick={connectTelegram}>{tgBusy ? 'Connecting…' : 'Connect Bot'}</button>
          <button className="btn btn-ghost" onClick={testTelegram}>Send Test Message</button>
        </div>
        <div style={{ marginTop: 18, background: 'var(--cream-2)', borderRadius: 14, padding: '14px 18px', fontSize: '.88rem', color: '#6d4c35' }}>
          <strong>Bot commands:</strong> /orders · /order YW-XXXXXX · /confirm · /processing · /ship · /deliver · /cancel · /stats · /products · /help
          <br />New order notifications include one-tap Confirm / Ship / Deliver buttons. Status changes and custom requests also notify this chat.
        </div>
      </Section>

      <Section title="Admin Password">
        <p style={{ color: '#97765c', fontSize: '.92rem' }}>
          The admin password is set through the <code>ADMIN_PASSWORD</code> environment variable
          (in Vercel → Project → Settings → Environment Variables). Change it there and redeploy to update it.
        </p>
      </Section>
    </>
  );
}
