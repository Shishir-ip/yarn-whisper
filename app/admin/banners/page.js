'use client';
import { useEffect, useState } from 'react';
import { adm, ImagePicker, Toggle } from '@/components/AdminBits';
import { useCart } from '@/components/CartContext';
import Empty from '@/components/Empty';

const EMPTY = { title: '', subtitle: '', image_url: '', link: '/shop', active: true, sort_order: 0, starts_at: '', ends_at: '' };

// ISO ↔ Bangladesh-time datetime-local strings
const toLocal = iso => iso ? new Date(new Date(iso).getTime() + 6 * 3600000).toISOString().slice(0, 16) : '';
const schedState = b => {
  if (!b.active) return ['Hidden', 'st-cancelled'];
  const now = Date.now();
  if (b.starts_at && new Date(b.starts_at).getTime() > now) return ['Scheduled', 'st-pending'];
  if (b.ends_at && new Date(b.ends_at).getTime() < now) return ['Ended', 'st-cancelled'];
  return ['Live', 'st-delivered'];
};

export default function AdminBanners() {
  const { toast } = useCart();
  const [list, setList] = useState(null);
  const [editing, setEditing] = useState(null);
  const [busy, setBusy] = useState(false);

  const load = () => adm('banners').then(setList).catch(e => toast(e.message));
  useEffect(() => { load(); }, []);

  const save = async () => {
    if (!editing.image_url) { toast('Add a banner image first'); return; }
    setBusy(true);
    try {
      const body = { ...editing, image_url: editing.image_url };
      if (editing.id) await adm('banners/' + editing.id, { method: 'PUT', body });
      else await adm('banners', { method: 'POST', body });
      toast('Banner saved ✓'); setEditing(null); load();
    } catch (e) { toast(e.message); }
    finally { setBusy(false); }
  };

  const del = async (b) => {
    if (!confirm('Delete this banner?')) return;
    try { await adm('banners/' + b.id, { method: 'DELETE' }); toast('Deleted'); load(); }
    catch (e) { toast(e.message); }
  };

  return (
    <>
      <div className="admin-head">
        <h1>Home Banners</h1>
        <button className="btn btn-sm" onClick={() => setEditing({ ...EMPTY })}>+ Add Banner</button>
      </div>
      <p style={{ color: '#97765c', marginBottom: 20, fontSize: '.93rem' }}>
        These rotate on the home page hero. Use wide images (about 1700×630). If none are added, your cover photo is shown.
        Set <strong>Show from / until</strong> to schedule a banner — it appears and disappears automatically.
      </p>

      {editing && (
        <div className="adm-form">
          <h3>{editing.id ? 'Edit Banner' : 'New Banner'}</h3>
          <div className="form-grid">
            <div className="field"><label>Title</label><input value={editing.title} onChange={e => setEditing({ ...editing, title: e.target.value })} placeholder="Winter Bloom Collection" /></div>
            <div className="field"><label>Subtitle</label><input value={editing.subtitle} onChange={e => setEditing({ ...editing, subtitle: e.target.value })} placeholder="Everlasting flowers for cozy homes" /></div>
            <div className="field"><label>Button link</label><input value={editing.link} onChange={e => setEditing({ ...editing, link: e.target.value })} placeholder="/shop or /campaigns/slug" /></div>
            <div className="field"><label>Order (smaller = first)</label><input type="number" value={editing.sort_order} onChange={e => setEditing({ ...editing, sort_order: e.target.value })} /></div>
            <div className="field"><label>Show from (optional, BD time)</label><input type="datetime-local" value={editing.starts_at || ''} onChange={e => setEditing({ ...editing, starts_at: e.target.value })} /></div>
            <div className="field"><label>Show until (optional, BD time)</label><input type="datetime-local" value={editing.ends_at || ''} onChange={e => setEditing({ ...editing, ends_at: e.target.value })} /></div>
            <div className="field full"><label>Banner image *</label>
              <ImagePicker single images={editing.image_url ? [editing.image_url] : []} onChange={imgs => setEditing({ ...editing, image_url: imgs[0] || '' })} toast={toast} />
            </div>
            <div className="field full"><Toggle checked={editing.active} onChange={v => setEditing({ ...editing, active: v })} label="Show on home page" /></div>
          </div>
          <div style={{ display: 'flex', gap: 10 }}>
            <button className="btn" disabled={busy} onClick={save}>{busy ? 'Saving…' : 'Save Banner'}</button>
            <button className="btn btn-ghost" onClick={() => setEditing(null)}>Cancel</button>
          </div>
        </div>
      )}

      {!list ? <Empty icon="image" title="Loading…" /> : list.length === 0 ? (
        <Empty icon="image" title="No custom banners">The default cover-photo hero is showing. Add banners for campaigns and offers.</Empty>
      ) : (
        <div className="table-wrap">
          <table className="adm">
            <thead><tr><th></th><th>Title</th><th>Link</th><th>Order</th><th>Status</th><th></th></tr></thead>
            <tbody>
              {list.map(b => (
                <tr key={b.id}>
                  <td><img className="thumb" style={{ width: 90, height: 46 }} src={b.image_url} alt="" /></td>
                  <td data-label="Title"><strong>{b.title || '(no title)'}</strong><br /><span style={{ fontSize: '.82rem', color: '#97765c' }}>{b.subtitle}</span></td>
                  <td data-label="Link">{b.link}</td>
                  <td data-label="Order">{b.sort_order}</td>
                  <td data-label="Status">{(() => { const [label, cls] = schedState(b); return <span className={'status-pill ' + cls}>{label}</span>; })()}
                    {(b.starts_at || b.ends_at) && <div style={{ fontSize: '.76rem', color: '#97765c', marginTop: 4 }}>
                      {b.starts_at ? 'from ' + new Date(b.starts_at).toLocaleString('en-GB', { timeZone: 'Asia/Dhaka', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : ''}
                      {b.ends_at ? ' until ' + new Date(b.ends_at).toLocaleString('en-GB', { timeZone: 'Asia/Dhaka', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : ''}
                    </div>}
                  </td>
                  <td data-label="" style={{ whiteSpace: 'nowrap' }}>
                    <button className="btn btn-ghost btn-sm" onClick={() => setEditing({ ...b, starts_at: toLocal(b.starts_at), ends_at: toLocal(b.ends_at) })}>Edit</button>{' '}
                    <button className="btn btn-danger btn-sm" onClick={() => del(b)}>Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}