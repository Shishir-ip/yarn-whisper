'use client';
import { Fragment, useEffect, useState } from 'react';
import { adm } from '@/components/AdminBits';
import { useCart } from '@/components/CartContext';
import { STATUSES, STATUS_META, tk } from '@/lib/utils';
import { Icon } from '@/components/Icons';
import Empty from '@/components/Empty';

function DeliveryNoteEditor({ order, onSaved }) {
  const { toast } = useCart();
  const [v, setV] = useState(order.delivery_note || '');
  const [busy, setBusy] = useState(false);
  const save = async () => {
    setBusy(true);
    try {
      await adm('orders/' + order.id, { method: 'PATCH', body: { delivery_note: v } });
      toast('Delivery note saved ✓');
      onSaved(v);
    } catch (e) { toast(e.message); }
    finally { setBusy(false); }
  };
  return (
    <div style={{ marginTop: 12 }}>
      <strong style={{ display: 'flex', alignItems: 'center', gap: 6 }}><Icon name="truck" size={15} /> Delivery note (shown to customer on Track page)</strong>
      <div style={{ display: 'flex', gap: 8, marginTop: 8, flexWrap: 'wrap' }}>
        <input value={v} onChange={e => setV(e.target.value)} placeholder="e.g. Arriving Thursday via Sundarban courier"
          style={{ flex: 1, minWidth: 200, background: 'var(--paper)', border: '1.5px solid var(--line)', borderRadius: 10, padding: '8px 12px', outline: 'none' }} />
        <button className="btn btn-sm" disabled={busy} onClick={save}>{busy ? 'Saving…' : 'Save Note'}</button>
      </div>
    </div>
  );
}

export default function AdminOrders() {
  const { toast } = useCart();
  const [list, setList] = useState(null);
  const [filter, setFilter] = useState('all');
  const [openId, setOpenId] = useState(null);
  const [q, setQ] = useState('');
  const [date, setDate] = useState('');
  const [exporting, setExporting] = useState(false);

  const load = () => adm('orders').then(setList).catch(e => toast(e.message));
  useEffect(() => { load(); }, []);

  const exportCsv = async () => {
    setExporting(true);
    try {
      const res = await fetch('/api/admin/export/orders');
      if (!res.ok) throw new Error('Export failed');
      const blob = await res.blob();
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = `yarn-whisper-orders-${new Date().toISOString().slice(0, 10)}.csv`;
      a.click();
      URL.revokeObjectURL(a.href);
      toast('Orders exported ✓');
    } catch (e) { toast(e.message); }
    finally { setExporting(false); }
  };

  const setStatus = async (o, status) => {
    try {
      await adm('orders/' + o.id, { method: 'PATCH', body: { status } });
      toast(`${o.order_number} → ${status} ✓`);
      setList(l => l.map(x => x.id === o.id ? { ...x, status } : x));
    } catch (e) { toast(e.message); }
  };

  const needle = q.trim().toLowerCase();
  const shown = (list || []).filter(o => {
    if (filter !== 'all' && o.status !== filter) return false;
    if (date && new Date(o.created_at).toLocaleDateString('en-CA') !== date) return false;
    if (needle && !(
      o.order_number.toLowerCase().includes(needle) ||
      (o.customer_name || '').toLowerCase().includes(needle) ||
      (o.phone || '').replace(/\s/g, '').includes(needle.replace(/\s/g, ''))
    )) return false;
    return true;
  });

  return (
    <>
      <div className="admin-head">
        <h1>Orders {list ? `(${list.length})` : ''}</h1>
        <button className="btn btn-outline btn-sm" onClick={exportCsv} disabled={exporting || !list?.length}>
          <Icon name="download" size={15} /> {exporting ? 'Exporting…' : 'Export CSV'}
        </button>
      </div>
      <div className="order-tools">
        <div className="search-box">
          <Icon name="search" size={16} />
          <input value={q} onChange={e => setQ(e.target.value)} placeholder="Search order number, name or phone…" />
        </div>
        <input type="date" value={date} onChange={e => setDate(e.target.value)} aria-label="Filter by date" />
        {(q || date) && <button className="btn btn-ghost btn-sm" onClick={() => { setQ(''); setDate(''); }}>Clear</button>}
      </div>
      <div className="toolbar">
        <button className={'chip' + (filter === 'all' ? ' on' : '')} onClick={() => setFilter('all')}>All</button>
        {STATUSES.map(s => (
          <button key={s} className={'chip' + (filter === s ? ' on' : '')} onClick={() => setFilter(s)}>
            <Icon name={STATUS_META[s].iconName} size={14} /> {s} {list ? `(${list.filter(o => o.status === s).length})` : ''}
          </button>
        ))}
      </div>
      {!list ? <Empty icon="basket" title="Loading…" /> : shown.length === 0 ? (
        <Empty icon="basket" title={list.length ? 'No orders match your search or filters' : 'No orders yet'} />
      ) : (
        <div className="table-wrap">
          <table className="adm">
            <thead><tr><th>Order</th><th>Customer</th><th>Items</th><th>Total</th><th>Status</th><th>Date</th><th></th></tr></thead>
            <tbody>
              {shown.map(o => (
                <Fragment key={o.id}>
                  <tr>
                    <td data-label="Order"><strong>{o.order_number}</strong></td>
                    <td data-label="Customer">{o.customer_name}<br /><span style={{ fontSize: '.82rem', color: '#97765c' }}>{o.phone}</span></td>
                    <td data-label="Items">{(o.items || []).reduce((a, i) => a + i.qty, 0)} pcs</td>
                    <td data-label="Total"><strong>{tk(o.total)}</strong></td>
                    <td data-label="Status">
                      <select value={o.status} onChange={e => setStatus(o, e.target.value)}
                        style={{ border: '1.5px solid var(--line)', borderRadius: 999, padding: '6px 12px', background: 'var(--paper)', fontWeight: 700 }}>
                        {STATUSES.map(s => <option key={s} value={s}>{STATUS_META[s].label}</option>)}
                      </select>
                    </td>
                    <td data-label="Date" style={{ whiteSpace: 'nowrap' }}>{new Date(o.created_at).toLocaleDateString('en-GB')}<br /><span style={{ fontSize: '.8rem', color: '#97765c' }}>{new Date(o.created_at).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}</span></td>
                    <td data-label=""><button className="btn btn-ghost btn-sm" onClick={() => setOpenId(openId === o.id ? null : o.id)}>{openId === o.id ? 'Hide' : 'Details'}</button></td>
                  </tr>
                  {openId === o.id && (
                    <tr>
                      <td colSpan={7} className="detail-cell" style={{ background: '#fbf6ec' }}>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 18, padding: '8px 4px' }}>
                          <div>
                            <strong style={{ display: 'flex', alignItems: 'center', gap: 6 }}><Icon name="yarn" size={15} /> Items</strong>
                            {(o.items || []).map((i, k) => (
                              <div key={k} style={{ display: 'flex', gap: 10, alignItems: 'center', marginTop: 8 }}>
                                {i.image && <img className="thumb" src={i.image} alt="" />}
                                <span>{i.name}{i.variants && Object.keys(i.variants).length ? ' (' + Object.entries(i.variants).map(([a, b]) => `${a}: ${b}`).join(', ') + ')' : ''} × {i.qty} — <strong>{tk(i.price * i.qty)}</strong></span>
                              </div>
                            ))}
                            <div style={{ marginTop: 8, fontSize: '.88rem', color: '#97765c' }}>
                              Subtotal {tk(o.subtotal)} · Savings {tk(o.savings)}
                              {o.coupon_code && <> · Coupon <strong>{o.coupon_code}</strong> (−{tk(o.coupon_discount)})</>}
                            </div>
                          </div>
                          <div>
                            <strong style={{ display: 'flex', alignItems: 'center', gap: 6 }}><Icon name="pin" size={15} /> Delivery</strong>
                            <p style={{ marginTop: 6 }}>{o.address}</p>
                            <p style={{ marginTop: 6, display: 'flex', alignItems: 'center', gap: 6 }}><Icon name="phone" size={14} /> <a href={'tel:' + o.phone} style={{ color: 'var(--brown)', fontWeight: 700 }}>{o.phone}</a></p>
                            {o.note && <p style={{ marginTop: 6, display: 'flex', alignItems: 'center', gap: 6 }}><Icon name="note" size={14} /> {o.note}</p>}
                            <DeliveryNoteEditor order={o} onSaved={note => setList(l => l.map(x => x.id === o.id ? { ...x, delivery_note: note } : x))} />
                          </div>
                        </div>
                      </td>
                    </tr>
                  )}
                </Fragment>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}