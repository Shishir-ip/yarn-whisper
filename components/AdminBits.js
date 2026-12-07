'use client';
import { useRef, useState } from 'react';
import { Icon } from './Icons';

export async function adm(path, opts = {}) {
  const res = await fetch('/api/admin/' + path, {
    headers: opts.body && !(opts.body instanceof FormData) ? { 'Content-Type': 'application/json' } : undefined,
    ...opts,
    body: opts.body instanceof FormData ? opts.body : opts.body ? JSON.stringify(opts.body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || 'Request failed');
  return data;
}

export function ImagePicker({ images, onChange, single = false, toast }) {
  const fileRef = useRef(null);
  const [url, setUrl] = useState('');
  const [busy, setBusy] = useState(false);
  const list = images || [];

  const upload = async (files) => {
    setBusy(true);
    try {
      const added = [];
      for (const file of Array.from(files).slice(0, single ? 1 : 10)) {
        const fd = new FormData();
        fd.append('file', file);
        const { url } = await adm('upload', { method: 'POST', body: fd });
        added.push(url);
      }
      onChange(single ? added.slice(0, 1) : [...list, ...added].slice(0, 10));
      toast('Photo uploaded ✓');
    } catch (e) { toast('Upload failed: ' + e.message); }
    finally { setBusy(false); if (fileRef.current) fileRef.current.value = ''; }
  };

  const addUrl = () => {
    const u = url.trim();
    if (!u) return;
    if (!/^https?:\/\//.test(u) && !u.startsWith('/')) { toast('Enter a valid image URL'); return; }
    onChange(single ? [u] : [...list, u].slice(0, 10));
    setUrl('');
  };

  return (
    <div>
      <div className="img-chips">
        {list.map((src, i) => (
          <div className="img-chip" key={i}>
            <img src={src} alt="" />
            <button type="button" onClick={() => onChange(list.filter((_, k) => k !== i))}>✕</button>
          </div>
        ))}
      </div>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
        <button type="button" className="btn btn-ghost btn-sm" disabled={busy} onClick={() => fileRef.current?.click()}>
          {busy ? 'Uploading…' : <><Icon name="camera" size={15} /> Upload Photo</>}
        </button>
        <input ref={fileRef} type="file" accept="image/*" multiple={!single} hidden onChange={e => e.target.files?.length && upload(e.target.files)} />
        <input value={url} onChange={e => setUrl(e.target.value)} placeholder="…or paste image link (saves storage)"
          style={{ flex: 1, minWidth: 180, background: 'var(--paper)', border: '1.5px solid var(--line)', borderRadius: 999, padding: '8px 16px', outline: 'none' }} />
        <button type="button" className="btn btn-sm" onClick={addUrl}>Add Link</button>
      </div>
    </div>
  );
}

export function Toggle({ checked, onChange, label }) {
  return (
    <label style={{ display: 'flex', alignItems: 'center', gap: 10, fontWeight: 700, cursor: 'pointer', fontSize: '.93rem' }}>
      <input type="checkbox" checked={checked} onChange={e => onChange(e.target.checked)} style={{ width: 18, height: 18, accentColor: 'var(--brown)' }} />
      {label}
    </label>
  );
}