'use client';
import { useEffect, useState } from 'react';
import { adm } from '@/components/AdminBits';
import { useCart } from '@/components/CartContext';
import { Icon } from '@/components/Icons';
import Empty from '@/components/Empty';

const RSTATUSES = ['new', 'contacted', 'completed', 'declined'];
const RMETA = {
  new: { label: 'New', cls: 'st-pending' },
  contacted: { label: 'Contacted', cls: 'st-confirmed' },
  completed: { label: 'Completed', cls: 'st-delivered' },
  declined: { label: 'Declined', cls: 'st-cancelled' },
};

function RequestNote({ r, onSaved }) {
  const { toast } = useCart();
  const [v, setV] = useState(r.admin_note || '');
  const [busy, setBusy] = useState(false);
  const save = async () => {
    setBusy(true);
    try {
      await adm('custom-requests/' + r.id, { method: 'PATCH', body: { admin_note: v } });
      toast('Note saved ✓'); onSaved(v);
    } catch (e) { toast(e.message); }
    finally { setBusy(false); }
  };
  return (
    <div style={{ display: 'flex', gap: 8, marginTop: 8, flexWrap: 'wrap' }}>
      <input value={v} onChange={e => setV(e.target.value)} placeholder="Private note (e.g. quoted ৳600, starting Friday)"
        style={{ flex: 1, minWidth: 180, background: 'var(--paper)', border: '1.5px solid var(--line)', borderRadius: 10, padding: '7px 12px', outline: 'none', fontSize: '.88rem' }} />
      <button className="btn btn-sm" disabled={busy} onClick={save}>{busy ? '…' : 'Save'}</button>
    </div>
  );
}

export default function AdminCustomRequests() {
  const { toast } = useCart();
  const [list, setList] = useState(null);
  const [filter, setFilter] = useState('all');
  const [openId, setOpenId] = useState(null);

  const load = () => adm('custom-requests').then(setList).catch(e => toast(e.message));
  useEffect(() => { load(); }, []);

  const setStatus = async (r, status) => {
    try {
      await adm('custom-requests/' + r.id, { method: 'PATCH', body: { status } });
      toast(`Request marked ${status} ✓`);
      setList(l => l.map(x => x.id === r.id ? { ...x, status } : x));
    } catch (e) { toast(e.message); }
  };

  const del = async (r) => {
    if (!confirm(`Delete the request from ${r.name}?`)) return;
    try { await adm('custom-requests/' + r.id, { method: 'DELETE' }); toast('Deleted'); load(); }
    catch (e) { toast(e.message); }
  };

  const shown = (list || []).filter(r => filter === 'all' || r.status === filter);

  return (
    <>
      <div className="admin-head"><h1>Custom Requests {list ? `(${list.length})` : ''}</h1></div>
      <p style={{ color: '#97765c', marginBottom: 16, fontSize: '.93rem' }}>
        Ideas customers sent through the <strong>Request a Custom Piece</strong> form. New requests also arrive on Telegram.
      </p>
      <div className="toolbar">
        <button className={'chip' + (filter === 'all' ? ' on' : '')} onClick={() => setFilter('all')}>All</button>
        {RSTATUSES.map(s => (
          <button key={s} className={'chip' + (filter === s ? ' on' : '')} onClick={() => setFilter(s)}>
            {RMETA[s].label} {list ? `(${list.filter(r => r.status === s).length})` : ''}
          </button>
        ))}
      </div>
      {!list ? <Empty icon="needle" title="Loading…" /> : shown.length === 0 ? (
        <Empty icon="needle" title={list.length ? 'No requests in this filter' : 'No custom requests yet'}>
          Share the /custom-order page on your Facebook page to invite ideas.
        </Empty>
      ) : (
        <div className="table-wrap">
          <table className="adm">
            <thead><tr><th>Customer</th><th>Idea</th><th>Budget</th><th>Status</th><th>Date</th><th></th></tr></thead>
            <tbody>
              {shown.map(r => (
                <tr key={r.id}>
                  <td data-label="Customer"><strong>{r.name}</strong><br /><a href={'tel:' + r.phone} style={{ fontSize: '.85rem', color: 'var(--brown)', fontWeight: 700 }}>{r.phone}</a></td>
                  <td data-label="Idea" style={{ maxWidth: 340 }}>{r.description.slice(0, 110)}{r.description.length > 110 ? '…' : ''}</td>
                  <td data-label="Budget">{r.budget || '—'}</td>
                  <td data-label="Status">
                    <select value={r.status} onChange={e => setStatus(r, e.target.value)}
                      style={{ border: '1.5px solid var(--line)', borderRadius: 999, padding: '6px 12px', background: 'var(--paper)', fontWeight: 700 }}>
                      {RSTATUSES.map(s => <option key={s} value={s}>{RMETA[s].label}</option>)}
                    </select>
                  </td>
                  <td data-label="Date" style={{ whiteSpace: 'nowrap' }}>{new Date(r.created_at).toLocaleDateString('en-GB')}</td>
                  <td data-label="" style={{ whiteSpace: 'nowrap' }}>
                    <button className="btn btn-ghost btn-sm" onClick={() => setOpenId(openId === r.id ? null : r.id)}>{openId === r.id ? 'Hide' : 'Details'}</button>{' '}
                    <button className="btn btn-danger btn-sm" onClick={() => del(r)}>Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {openId && shown.some(r => r.id === openId) && (() => {
            const r = shown.find(x => x.id === openId);
            return (
              <div className="adm-form" style={{ marginTop: 14 }}>
                <h3 style={{ display: 'flex', alignItems: 'center', gap: 8 }}><Icon name="needle" size={17} /> Request from {r.name}</h3>
                <p style={{ whiteSpace: 'pre-wrap', color: '#6d4c35' }}>{r.description}</p>
                {r.photo_url && <p style={{ marginTop: 8 }}><Icon name="image" size={14} /> Reference: <a href={r.photo_url} target="_blank" rel="noopener" style={{ color: 'var(--brown)', fontWeight: 700, wordBreak: 'break-all' }}>{r.photo_url}</a></p>}
                {r.budget && <p style={{ marginTop: 6 }}>Budget: <strong>{r.budget}</strong></p>}
                <RequestNote r={r} onSaved={note => setList(l => l.map(x => x.id === r.id ? { ...x, admin_note: note } : x))} />
              </div>
            );
          })()}
        </div>
      )}
    </>
  );
}
