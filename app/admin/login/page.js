'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function AdminLogin() {
  const [pw, setPw] = useState('');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const router = useRouter();

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true); setErr('');
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: pw }),
      });
      if (!res.ok) throw new Error('Wrong password');
      router.push('/admin');
      router.refresh();
    } catch (e2) { setErr(e2.message); }
    finally { setBusy(false); }
  };

  return (
    <div className="login-wrap">
      <form className="login-card" onSubmit={submit}>
        <img src="/logo.jpg" alt="Yarn Whisper" />
        <h2 style={{ marginBottom: 4 }}>Admin Studio</h2>
        <p className="script" style={{ fontSize: '1.3rem', marginBottom: 22 }}>behind the stitches</p>
        <div className="field">
          <input type="password" value={pw} onChange={e => setPw(e.target.value)} placeholder="Admin password" autoFocus style={{ textAlign: 'center' }} />
          {err && <div className="err">{err}</div>}
        </div>
        <button className="btn btn-block" disabled={busy}>{busy ? 'Checking…' : 'Enter Studio 🧶'}</button>
      </form>
    </div>
  );
}