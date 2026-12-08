'use client';
import { useState } from 'react';
import Link from 'next/link';
import { Icon } from '@/components/Icons';
import { CrochetFlower, YarnBall } from '@/components/YarnDecor';

export default function CustomOrderPage() {
  const [form, setForm] = useState({ name: '', phone: '', description: '', photo_url: '', budget: '' });
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [serverErr, setServerErr] = useState('');

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const submit = async (e) => {
    e.preventDefault();
    const errs = {};
    if (form.name.trim().length < 2) errs.name = 'Please enter your full name';
    if (!/^(\+?88)?01[3-9]\d{8}$/.test(form.phone.replace(/[\s-]/g, ''))) errs.phone = 'Enter a valid Bangladeshi number (e.g. 01XXXXXXXXX)';
    if (form.description.trim().length < 10) errs.description = 'Tell us a little more about your idea';
    if (form.photo_url.trim() && !/^https?:\/\//.test(form.photo_url.trim())) errs.photo_url = 'Link must start with http:// or https://';
    setErrors(errs);
    if (Object.keys(errs).length) return;
    setBusy(true); setServerErr('');
    try {
      const res = await fetch('/api/custom-request', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: form.name.trim(), phone: form.phone.trim(), description: form.description.trim(),
          photo_url: form.photo_url.trim(), budget: form.budget.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Something went wrong');
      setDone(true);
    } catch (err) { setServerErr(err.message); }
    finally { setBusy(false); }
  };

  if (done) return (
    <div className="section container">
      <div className="adm-form" style={{ maxWidth: 560, margin: '0 auto', textAlign: 'center', animation: 'fadeUp .5s ease' }}>
        <span className="big" style={{ display: 'inline-flex', color: 'var(--brown)' }}><Icon name="needle" size={42} strokeWidth={1.2} /></span>
        <h2 style={{ marginTop: 10 }}>Request received!</h2>
        <p style={{ color: '#6d4c35', marginTop: 8 }}>
          Thank you for trusting us with your idea. <strong>We will contact you soon</strong> on your
          phone number to discuss the design, colours, price and timeline.
        </p>
        <div style={{ display: 'grid', gap: 10, marginTop: 20 }}>
          <Link href="/shop" className="btn">Browse Ready-Made Pieces</Link>
          <Link href="/" className="btn btn-ghost btn-sm">Back to Home</Link>
        </div>
      </div>
    </div>
  );

  return (
    <div className="page-enter section" style={{ overflow: 'hidden' }}>
      <CrochetFlower className="float-a" size={70} style={{ top: 30, right: '3%' }} />
      <YarnBall className="float-b" size={56} style={{ bottom: 40, left: '2%' }} />
      <div className="container">
        <div className="section-head">
          <span className="script">made just for you</span>
          <h2>Request a Custom Piece</h2>
          <p>Dreaming of a specific flower, colour or character? Tell us your idea and we'll crochet it by hand.</p>
        </div>
        <form onSubmit={submit} className="adm-form" style={{ maxWidth: 640, margin: '0 auto' }}>
          <div className="field">
            <label>Your Name *</label>
            <input value={form.name} onChange={e => set('name', e.target.value)} placeholder="Your name" />
            {errors.name && <div className="err">{errors.name}</div>}
          </div>
          <div className="field">
            <label>Phone Number *</label>
            <input value={form.phone} onChange={e => set('phone', e.target.value)} placeholder="01XXXXXXXXX" inputMode="tel" />
            {errors.phone && <div className="err">{errors.phone}</div>}
            <div className="hint">We'll call or message this number to discuss your custom piece.</div>
          </div>
          <div className="field">
            <label>Describe Your Idea *</label>
            <textarea value={form.description} onChange={e => set('description', e.target.value)} style={{ minHeight: 110 }}
              placeholder="What would you like? E.g. a bouquet of blue lilies with white roses, pastel keychain for my sister's birthday…" />
            {errors.description && <div className="err">{errors.description}</div>}
          </div>
          <div className="field">
            <label>Reference Photo Link (optional)</label>
            <input value={form.photo_url} onChange={e => set('photo_url', e.target.value)} placeholder="https://… (Pinterest, Facebook, anywhere)" />
            {errors.photo_url && <div className="err">{errors.photo_url}</div>}
            <div className="hint">Paste a link to a picture you love — it helps us match your vision.</div>
          </div>
          <div className="field">
            <label>Budget (optional)</label>
            <input value={form.budget} onChange={e => set('budget', e.target.value)} placeholder="e.g. around ৳500" />
          </div>
          {serverErr && <div className="err" style={{ marginBottom: 12 }}>{serverErr}</div>}
          <button className="btn btn-block" disabled={busy}>{busy ? 'Sending your idea…' : 'Send Custom Request'}</button>
          <p style={{ fontSize: '.82rem', color: '#97765c', marginTop: 12, textAlign: 'center' }}>
            No payment now — we'll agree on price and details together before starting.
          </p>
        </form>
      </div>
    </div>
  );
}
