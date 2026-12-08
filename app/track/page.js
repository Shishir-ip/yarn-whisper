'use client';
import { Suspense, useState, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import { STATUSES, STATUS_META, tk } from '@/lib/utils';
import { YarnBall } from '@/components/YarnDecor';
import { Icon } from '@/components/Icons';
import Empty from '@/components/Empty';

function TrackInner() {
  const params = useSearchParams();
  const [num, setNum] = useState(params.get('number') || '');
  const [order, setOrder] = useState(null);
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);

  const lookup = async (n) => {
    const number = (n || num).trim().toUpperCase();
    if (!number) return;
    setBusy(true); setErr(''); setOrder(null);
    try {
      const res = await fetch('/api/track?number=' + encodeURIComponent(number));
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Order not found');
      setOrder(data);
    } catch (e) { setErr(e.message); }
    finally { setBusy(false); }
  };

  useEffect(() => {
    const n = params.get('number');
    if (n) lookup(n);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const flow = STATUSES.filter(s => s !== 'cancelled');
  const idx = order ? flow.indexOf(order.status) : -1;

  return (
    <div className="track-box">
      <form className="track-form" onSubmit={e => { e.preventDefault(); lookup(); }}>
        <input className="field-input" style={{ width: '100%', background: 'var(--paper)', border: '1.5px solid var(--line)', borderRadius: 999, padding: '13px 22px', outline: 'none' }}
          placeholder="Enter order number (e.g. YW-ABC123)" value={num} onChange={e => setNum(e.target.value)} />
        <button className="btn" disabled={busy}>{busy ? 'Checking…' : 'Track Order'}</button>
      </form>
      {err && <Empty icon="search" title={err} style={{ padding: '40px 0' }}>Double-check the number from your order confirmation, or message us on Facebook.</Empty>}
      {order && (
        <div className="adm-form" style={{ marginTop: 30, animation: 'fadeUp .5s ease' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
            <h3>Order {order.order_number}</h3>
            <span className={'status-pill st-' + order.status}>{STATUS_META[order.status]?.label || order.status}</span>
          </div>
          <p style={{ fontSize: '.9rem', color: '#97765c', margin: '6px 0 4px' }}>
            Placed {new Date(order.created_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })} · Total {tk(order.total)}
          </p>
          <div style={{ fontSize: '.9rem', color: '#6d4c35' }}>
            {order.items.map((i, k) => <div key={k}>• {i.name} × {i.qty}</div>)}
          </div>
          {order.delivery_note && (
            <div className="delivery-note"><Icon name="truck" size={16} /> <span>{order.delivery_note}</span></div>
          )}
          {order.status === 'cancelled' ? (
            <Empty icon="close" title="Order Cancelled" style={{ padding: '30px 0 10px' }}>{STATUS_META.cancelled.desc} Contact us if you have questions.</Empty>
          ) : (
            <div className="timeline">
              {flow.map((s, k) => (
                <div key={s} className={'tl-step' + (k <= idx ? ' done' : '') + (k === idx ? ' current' : '')}>
                  <span className="dot">{k <= idx ? <Icon name={STATUS_META[s].iconName} size={13} strokeWidth={2} /> : '·'}</span>
                  <h4>{STATUS_META[s].label}</h4>
                  <p>{STATUS_META[s].desc}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function RecentOrders() {
  const [list, setList] = useState(null);
  const [live, setLive] = useState({});
  const [openNum, setOpenNum] = useState(null);

  useEffect(() => {
    let saved = [];
    try { saved = JSON.parse(localStorage.getItem('yw_recent_orders') || '[]'); } catch {}
    setList(saved);
    saved.forEach(async (o) => {
      try {
        const res = await fetch('/api/track?number=' + encodeURIComponent(o.number));
        const d = res.ok ? await res.json() : { status: 'unknown' };
        setLive(m => ({ ...m, [o.number]: d }));
      } catch { setLive(m => ({ ...m, [o.number]: { status: 'unknown' } })); }
    });
  }, []);

  if (!list || !list.length) return null;
  const flow = STATUSES.filter(s => s !== 'cancelled');

  return (
    <div className="recent-wrap">
      <div className="recent-head">
        <span className="script">saved on this device</span>
        <h3>Your Recent Orders</h3>
      </div>
      {list.map((o, k) => {
        const d = live[o.number];
        const status = d?.status;
        const idx = status ? flow.indexOf(status) : -1;
        const open = openNum === o.number;
        return (
          <div className="recent-card" key={o.number} style={{ animationDelay: (k * 60) + 'ms' }}>
            <button className="recent-top" onClick={() => setOpenNum(open ? null : o.number)} aria-expanded={open}>
              <span className="recent-num">{o.number}</span>
              <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                {status && status !== 'unknown'
                  ? <span className={'status-pill st-' + status}>{STATUS_META[status]?.label || status}</span>
                  : <span className="status-pill" style={{ background: 'var(--cream-2)', color: '#97765c' }}>{status === 'unknown' ? 'Not found' : 'Checking…'}</span>}
                <span className={'chev' + (open ? ' open' : '')}><Icon name="chevronDown" size={14} strokeWidth={2} /></span>
              </span>
            </button>
            <div className="recent-meta">
              <span>{new Date(o.date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })} · {o.items.reduce((a, i) => a + i.qty, 0)} pcs</span>
              <strong style={{ color: 'var(--brown)' }}>{tk(o.total)}</strong>
            </div>
            {open && (
              <div className="recent-body">
                <div className="recent-items">
                  {o.items.map((i, j) => (
                    <span key={j}>• {i.name}{i.variants && Object.keys(i.variants).length ? ' (' + Object.values(i.variants).join(', ') + ')' : ''} × {i.qty}</span>
                  ))}
                </div>
                {d?.delivery_note && (
                  <div className="delivery-note"><Icon name="truck" size={15} /> <span>{d.delivery_note}</span></div>
                )}
                {status === 'cancelled' ? (
                  <p style={{ marginTop: 12, fontSize: '.88rem', color: 'var(--red)' }}>{STATUS_META.cancelled.desc} Contact us if you have questions.</p>
                ) : status && status !== 'unknown' ? (
                  <div className="timeline">
                    {flow.map((s, j) => (
                      <div key={s} className={'tl-step' + (j <= idx ? ' done' : '') + (j === idx ? ' current' : '')}>
                        <span className="dot">{j <= idx ? <Icon name={STATUS_META[s].iconName} size={13} strokeWidth={2} /> : '·'}</span>
                        <h4>{STATUS_META[s].label}</h4>
                        <p>{STATUS_META[s].desc}</p>
                      </div>
                    ))}
                  </div>
                ) : null}
              </div>
            )}
          </div>
        );
      })}
      <p className="recent-empty">Stored only in this browser · view-only · status updates live</p>
    </div>
  );
}

export default function TrackPage() {
  return (
    <div className="page-enter section" style={{ overflow: 'hidden' }}>
      <YarnBall className="float-a" size={72} style={{ top: 30, right: '4%' }} />
      <div className="container">
        <div className="section-head">
          <span className="script">where is my piece?</span>
          <h2>Track Your Order</h2>
          <p>Enter your order number — or open a recent order below.</p>
        </div>
        <Suspense><TrackInner /></Suspense>
        <RecentOrders />
      </div>
    </div>
  );
}