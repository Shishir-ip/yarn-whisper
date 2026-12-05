'use client';
import { Suspense, useState, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import { STATUSES, STATUS_META, tk } from '@/lib/utils';
import { YarnBall } from '@/components/YarnDecor';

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
        <button className="btn" disabled={busy}>{busy ? 'Checking…' : 'Track 🔍'}</button>
      </form>
      {err && <div className="empty" style={{ padding: '40px 0' }}><span className="big">🔎</span><h3>{err}</h3><p>Double-check the number from your order confirmation, or message us on Facebook.</p></div>}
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
          {order.status === 'cancelled' ? (
            <div className="empty" style={{ padding: '30px 0 10px' }}><span className="big">✖️</span><h3>Order Cancelled</h3><p>{STATUS_META.cancelled.desc} Contact us if you have questions.</p></div>
          ) : (
            <div className="timeline">
              {flow.map((s, k) => (
                <div key={s} className={'tl-step' + (k <= idx ? ' done' : '') + (k === idx ? ' current' : '')}>
                  <span className="dot">{k <= idx ? STATUS_META[s].icon : '·'}</span>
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

export default function TrackPage() {
  return (
    <div className="page-enter section" style={{ overflow: 'hidden' }}>
      <YarnBall className="float-a" size={72} style={{ top: 30, right: '4%' }} />
      <div className="container">
        <div className="section-head">
          <span className="script">where is my piece?</span>
          <h2>Track Your Order</h2>
          <p>Enter the order number you received when placing your order.</p>
        </div>
        <Suspense><TrackInner /></Suspense>
      </div>
    </div>
  );
}