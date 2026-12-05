'use client';
import { useEffect, useState } from 'react';
import { adm } from '@/components/AdminBits';
import { useCart } from '@/components/CartContext';

const FIELDS = [
  ['announcement', 'Announcement bar (top of website)'],
  ['hero_title', 'Default hero title'],
  ['hero_subtitle', 'Default hero subtitle'],
  ['facebook_url', 'Facebook page link'],
  ['instagram_url', 'Instagram link'],
  ['whatsapp', 'WhatsApp number (e.g. 8801XXXXXXXXX)'],
  ['contact_email', 'Contact email'],
  ['delivery_note', 'Delivery note'],
];

export default function AdminSettings() {
  const { toast } = useCart();
  const [s, setS] = useState(null);
  const [busy, setBusy] = useState(false);
  const [tgBusy, setTgBusy] = useState(false);

  useEffect(() => { adm('settings').then(setS).catch(e => toast(e.message)); }, []);

  const save = async () => {
    setBusy(true);
    try {
      const body = {};
      for (const [k] of FIELDS) body[k] = s[k] || '';
      await adm('settings', { method: 'PUT', body });
      toast('Settings saved ✓');
    } catch (e) { toast(e.message); }
    finally { setBusy(false); }
  };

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

  if (!s) return <div className="empty"><span className="big">⚙️</span><h3>Loading…</h3></div>;

  return (
    <>
      <div className="admin-head"><h1>Settings</h1></div>

      <div className="adm-form">
        <h3>🧶 Website</h3>
        <div className="form-grid">
          {FIELDS.map(([k, label]) => (
            <div className="field" key={k}>
              <label>{label}</label>
              <input value={s[k] || ''} onChange={e => setS({ ...s, [k]: e.target.value })} />
            </div>
          ))}
        </div>
        <button className="btn" disabled={busy} onClick={save}>{busy ? 'Saving…' : 'Save Settings'}</button>
      </div>

      <div className="adm-form">
        <h3>🤖 Telegram Bot</h3>
        <p style={{ color: '#97765c', fontSize: '.92rem', marginBottom: 16 }}>
          Get orders instantly on Telegram and control the store with bot commands.
          Create a bot with <strong>@BotFather</strong>, paste the token below, then send
          <strong> /start</strong> to your bot — the chat connects automatically.
        </p>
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
          <br />New order notifications also include one-tap Confirm / Ship / Deliver buttons.
        </div>
      </div>

      <div className="adm-form">
        <h3>🔐 Admin Password</h3>
        <p style={{ color: '#97765c', fontSize: '.92rem' }}>
          The admin password is set through the <code>ADMIN_PASSWORD</code> environment variable
          (in Vercel → Project → Settings → Environment Variables). Change it there and redeploy to update it.
        </p>
      </div>
    </>
  );
}