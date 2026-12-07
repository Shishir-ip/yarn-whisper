'use client';
import { useEffect, useState } from 'react';
import { adm, Toggle } from '@/components/AdminBits';
import { useCart } from '@/components/CartContext';
import { tk } from '@/lib/utils';
import Empty from '@/components/Empty';

const EMPTY = { code: '', percent_off: 10, min_order: 0, usage_limit: '', active: true };

export default function AdminCoupons() {
  const { toast } = useCart();
  const [list, setList] = useState(null);
  const [editing, setEditing] = useState(null);
  const [busy, setBusy] = useState(false);

  const load = () => adm('coupons').then(setList).catch(e => toast(e.message));
  useEffect(() => { load(); }, []);

  const save = async () => {
    if (!editing.code.trim()) { toast('Enter a coupon code'); return; }
    setBusy(true);
    try {
      if (editing.id) await adm('coupons/' + editing.id, { method: 'PUT', body: editing });
      else await adm('coupons', { method: 'POST', body: editing });
      toast('Coupon saved ✓'); setEditing(null); load();
    } catch (e) { toast(e.message); }
    finally { setBusy(false); }
  };

  const del = async (c) => {
    if (!confirm(`Delete coupon ${c.code}? Customers will no longer be able to use it.`)) return;
    try { await adm('coupons/' + c.id, { method: 'DELETE' }); toast('Deleted'); load(); }
    catch (e) { toast(e.message); }
  };

  return (
    <>
      <div className="admin-head">
        <h1>Coupon Codes</h1>
        <button className="btn btn-sm" onClick={() => setEditing({ ...EMPTY })}>+ Add Coupon</button>
      </div>
      <p style={{ color: '#97765c', marginBottom: 20, fontSize: '.93rem' }}>
        Customers enter these at checkout for a percentage off their order. Share them on Facebook or in campaigns — e.g. LAUNCH10.
      </p>

      {editing && (
        <div className="adm-form">
          <h3>{editing.id ? 'Edit Coupon' : 'New Coupon'}</h3>
          <div className="form-grid">
            <div className="field"><label>Code *</label>
              <input value={editing.code} onChange={e => setEditing({ ...editing, code: e.target.value.toUpperCase().replace(/[^A-Z0-9_-]/g, '') })} placeholder="LAUNCH10" style={{ textTransform: 'uppercase', letterSpacing: 1 }} />
              <div className="hint">Letters, numbers, - and _ only. Customers type it exactly.</div>
            </div>
            <div className="field"><label>Discount (%)</label><input type="number" min="1" max="95" value={editing.percent_off} onChange={e => setEditing({ ...editing, percent_off: e.target.value })} /></div>
            <div className="field"><label>Minimum order (৳)</label><input type="number" min="0" value={editing.min_order} onChange={e => setEditing({ ...editing, min_order: e.target.value })} /></div>
            <div className="field"><label>Usage limit (blank = unlimited)</label><input type="number" min="1" value={editing.usage_limit ?? ''} onChange={e => setEditing({ ...editing, usage_limit: e.target.value })} placeholder="e.g. 50" /></div>
            <div className="field full"><Toggle checked={editing.active} onChange={v => setEditing({ ...editing, active: v })} label="Active — customers can use this code" /></div>
          </div>
          <div style={{ display: 'flex', gap: 10 }}>
            <button className="btn" disabled={busy} onClick={save}>{busy ? 'Saving…' : 'Save Coupon'}</button>
            <button className="btn btn-ghost" onClick={() => setEditing(null)}>Cancel</button>
          </div>
        </div>
      )}

      {!list ? <Empty icon="tag" title="Loading…" /> : list.length === 0 ? (
        <Empty icon="tag" title="No coupons yet">Create your first code — a launch discount is a lovely way to welcome customers.</Empty>
      ) : (
        <div className="table-wrap">
          <table className="adm">
            <thead><tr><th>Code</th><th>Discount</th><th>Min Order</th><th>Used</th><th>Status</th><th></th></tr></thead>
            <tbody>
              {list.map(c => (
                <tr key={c.id}>
                  <td data-label="Code"><strong style={{ letterSpacing: 1 }}>{c.code}</strong></td>
                  <td data-label="Discount">{c.percent_off}% off</td>
                  <td data-label="Min Order">{Number(c.min_order) > 0 ? tk(c.min_order) : '—'}</td>
                  <td data-label="Used">{c.used_count}{c.usage_limit !== null ? ` / ${c.usage_limit}` : ''}</td>
                  <td data-label="Status"><span className={'status-pill ' + (c.active ? 'st-delivered' : 'st-cancelled')}>{c.active ? 'Active' : 'Paused'}</span></td>
                  <td data-label="" style={{ whiteSpace: 'nowrap' }}>
                    <button className="btn btn-ghost btn-sm" onClick={() => setEditing({ ...c, usage_limit: c.usage_limit ?? '' })}>Edit</button>{' '}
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