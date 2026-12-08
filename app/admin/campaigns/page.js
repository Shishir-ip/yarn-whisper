'use client';
import { useEffect, useState } from 'react';
import { adm, ImagePicker, Toggle } from '@/components/AdminBits';
import { useCart } from '@/components/CartContext';
import Empty from '@/components/Empty';

const EMPTY = { name: '', description: '', banner_image: '', product_ids: [], active: true, starts_at: '', ends_at: '' };

const toLocal = iso => iso ? new Date(new Date(iso).getTime() + 6 * 3600000).toISOString().slice(0, 16) : '';
const schedState = c => {
  if (!c.active) return ['Hidden', 'st-cancelled'];
  const now = Date.now();
  if (c.starts_at && new Date(c.starts_at).getTime() > now) return ['Scheduled', 'st-pending'];
  if (c.ends_at && new Date(c.ends_at).getTime() < now) return ['Ended', 'st-cancelled'];
  return ['Live', 'st-delivered'];
};

export default function AdminCampaigns() {
  const { toast } = useCart();
  const [list, setList] = useState(null);
  const [products, setProducts] = useState([]);
  const [editing, setEditing] = useState(null);
  const [busy, setBusy] = useState(false);

  const load = () => {
    adm('campaigns').then(setList).catch(e => toast(e.message));
    adm('products').then(setProducts).catch(() => {});
  };
  useEffect(() => { load(); }, []);

  const save = async () => {
    if (!editing.name.trim()) { toast('Campaign name is required'); return; }
    setBusy(true);
    try {
      if (editing.id) await adm('campaigns/' + editing.id, { method: 'PUT', body: editing });
      else await adm('campaigns', { method: 'POST', body: editing });
      toast('Campaign saved ✓'); setEditing(null); load();
    } catch (e) { toast(e.message); }
    finally { setBusy(false); }
  };

  const del = async (c) => {
    if (!confirm(`Delete campaign "${c.name}"?`)) return;
    try { await adm('campaigns/' + c.id, { method: 'DELETE' }); toast('Deleted'); load(); }
    catch (e) { toast(e.message); }
  };

  const toggleProduct = (id) => setEditing(e => ({
    ...e,
    product_ids: e.product_ids.includes(id) ? e.product_ids.filter(x => x !== id) : [...e.product_ids, id],
  }));

  return (
    <>
      <div className="admin-head">
        <h1>Campaigns</h1>
        <button className="btn btn-sm" onClick={() => setEditing({ ...EMPTY, product_ids: [] })}>+ New Campaign</button>
      </div>
      <p style={{ color: '#97765c', marginBottom: 20, fontSize: '.93rem' }}>
        Campaigns are curated collections with their own page — perfect for seasonal offers and launches.
        Set <strong>Live from / until</strong> to schedule them automatically.
      </p>

      {editing && (
        <div className="adm-form">
          <h3>{editing.id ? 'Edit Campaign' : 'New Campaign'}</h3>
          <div className="form-grid">
            <div className="field"><label>Name *</label><input value={editing.name} onChange={e => setEditing({ ...editing, name: e.target.value })} placeholder="Spring Blossom Festival" /></div>
            <div className="field" style={{ paddingTop: 26 }}><Toggle checked={editing.active} onChange={v => setEditing({ ...editing, active: v })} label="Live on website" /></div>
            <div className="field"><label>Live from (optional, BD time)</label><input type="datetime-local" value={editing.starts_at || ''} onChange={e => setEditing({ ...editing, starts_at: e.target.value })} /></div>
            <div className="field"><label>Live until (optional, BD time)</label><input type="datetime-local" value={editing.ends_at || ''} onChange={e => setEditing({ ...editing, ends_at: e.target.value })} /></div>
            <div className="field full"><label>Description</label><textarea value={editing.description} onChange={e => setEditing({ ...editing, description: e.target.value })} placeholder="What's special about this collection?" /></div>
            <div className="field full"><label>Campaign banner (wide image)</label>
              <ImagePicker single images={editing.banner_image ? [editing.banner_image] : []} onChange={imgs => setEditing({ ...editing, banner_image: imgs[0] || '' })} toast={toast} />
            </div>
            <div className="field full">
              <label>Products in this campaign ({editing.product_ids.length} selected)</label>
              {products.length === 0 ? <p className="hint">Add products first, then select them here.</p> : (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(210px, 1fr))', gap: 8, maxHeight: 280, overflowY: 'auto', padding: 4 }}>
                  {products.map(p => (
                    <label key={p.id} style={{ display: 'flex', gap: 10, alignItems: 'center', background: editing.product_ids.includes(p.id) ? 'var(--cream-2)' : 'var(--paper)', border: '1.5px solid ' + (editing.product_ids.includes(p.id) ? 'var(--terra)' : 'var(--line)'), borderRadius: 12, padding: '8px 10px', cursor: 'pointer', fontSize: '.88rem', fontWeight: 600 }}>
                      <input type="checkbox" checked={editing.product_ids.includes(p.id)} onChange={() => toggleProduct(p.id)} style={{ accentColor: 'var(--brown)' }} />
                      <img src={p.images?.[0] || '/logo.jpg'} alt="" style={{ width: 34, height: 34, borderRadius: 8, objectFit: 'cover' }} />
                      {p.name}
                    </label>
                  ))}
                </div>
              )}
            </div>
          </div>
          <div style={{ display: 'flex', gap: 10 }}>
            <button className="btn" disabled={busy} onClick={save}>{busy ? 'Saving…' : 'Save Campaign'}</button>
            <button className="btn btn-ghost" onClick={() => setEditing(null)}>Cancel</button>
          </div>
        </div>
      )}

      {!list ? <Empty icon="bow" title="Loading…" /> : list.length === 0 ? (
        <Empty icon="bow" title="No campaigns yet">Create one for your next collection launch.</Empty>
      ) : (
        <div className="table-wrap">
          <table className="adm">
            <thead><tr><th></th><th>Name</th><th>Products</th><th>Page</th><th>Status</th><th></th></tr></thead>
            <tbody>
              {list.map(c => (
                <tr key={c.id}>
                  <td><img className="thumb" style={{ width: 90, height: 46 }} src={c.banner_image || '/cover.jpg'} alt="" /></td>
                  <td data-label="Name"><strong>{c.name}</strong></td>
                  <td data-label="Products">{(c.product_ids || []).length}</td>
                  <td data-label="Page"><a href={'/campaigns/' + c.slug} target="_blank" style={{ color: 'var(--brown)', fontWeight: 700 }}>/campaigns/{c.slug}</a></td>
                  <td data-label="Status">{(() => { const [label, cls] = schedState(c); return <span className={'status-pill ' + cls}>{label}</span>; })()}
                    {(c.starts_at || c.ends_at) && <div style={{ fontSize: '.76rem', color: '#97765c', marginTop: 4 }}>
                      {c.starts_at ? 'from ' + new Date(c.starts_at).toLocaleString('en-GB', { timeZone: 'Asia/Dhaka', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : ''}
                      {c.ends_at ? ' until ' + new Date(c.ends_at).toLocaleString('en-GB', { timeZone: 'Asia/Dhaka', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : ''}
                    </div>}
                  </td>
                  <td data-label="" style={{ whiteSpace: 'nowrap' }}>
                    <button className="btn btn-ghost btn-sm" onClick={() => setEditing({ ...c, product_ids: c.product_ids || [], starts_at: toLocal(c.starts_at), ends_at: toLocal(c.ends_at) })}>Edit</button>{' '}
                    <button className="btn btn-danger btn-sm" onClick={() => del(c)}>Delete</button>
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