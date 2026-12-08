'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { adm } from '@/components/AdminBits';
import { STATUS_META, tk } from '@/lib/utils';
import Empty from '@/components/Empty';
import CountUp from '@/components/CountUp';

function SalesChart({ daily }) {
  const max = Math.max(1, ...daily.map(d => d.orders));
  const label = d => new Date(d.day + 'T00:00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
  return (
    <>
      <div className="sales-chart">
        {daily.map(d => (
          <div className="bar" key={d.day}>
            <b>{label(d)} · {d.orders} order{d.orders === 1 ? '' : 's'} · {tk(d.revenue)}</b>
            <i style={{ height: Math.max(2, Math.round(d.orders / max * 100)) + '%' }} />
          </div>
        ))}
      </div>
      <div className="chart-legend"><span>{label(daily[0])}</span><span>{label(daily[daily.length - 1])}</span></div>
    </>
  );
}

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [err, setErr] = useState('');
  useEffect(() => { adm('stats').then(setStats).catch(e => setErr(e.message)); }, []);

  if (err) return <Empty icon="alert" title="Database not connected">{err}</Empty>;
  if (!stats) return <Empty icon="yarn" title="Loading…" />;

  return (
    <>
      <div className="admin-head"><h1>Dashboard</h1><Link href="/admin/products" className="btn btn-sm">+ Add Product</Link></div>
      <div className="stat-grid">
        <div className="stat-card"><div className="n"><CountUp value={stats.orders} /></div><div className="l">Total Orders</div></div>
        <div className="stat-card"><div className="n"><CountUp value={stats.revenue} format={tk} /></div><div className="l">Revenue (excl. cancelled)</div></div>
        <div className="stat-card"><div className="n"><CountUp value={stats.pending} /></div><div className="l">Pending Orders</div></div>
        <div className="stat-card"><div className="n"><CountUp value={stats.products} /></div><div className="l">Products</div></div>
        <div className="stat-card"><div className="n"><CountUp value={stats.activeCampaigns} /></div><div className="l">Live Campaigns</div></div>
      </div>
      {stats.daily && (
        <div className="stat-card" style={{ marginBottom: 26 }}>
          <div className="l" style={{ marginBottom: 4 }}>Last 30 days — orders per day (hover for revenue)</div>
          <SalesChart daily={stats.daily} />
        </div>
      )}
      <div className="admin-head"><h1 style={{ fontSize: '1.25rem' }}>Recent Orders</h1><Link href="/admin/orders" className="btn btn-ghost btn-sm">All Orders →</Link></div>
      {stats.recent.length ? (
        <div className="table-wrap">
          <table className="adm">
            <thead><tr><th>Order</th><th>Customer</th><th>Total</th><th>Status</th><th>Date</th></tr></thead>
            <tbody>
              {stats.recent.map(o => (
                <tr key={o.id}>
                  <td data-label="Order"><strong>{o.order_number}</strong></td>
                  <td data-label="Customer">{o.customer_name}</td>
                  <td data-label="Total">{tk(o.total)}</td>
                  <td data-label="Status"><span className={'status-pill st-' + o.status}>{STATUS_META[o.status]?.label || o.status}</span></td>
                  <td data-label="Date">{new Date(o.created_at).toLocaleDateString('en-GB')}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <Empty icon="basket" title="No orders yet">They'll appear here the moment someone orders.</Empty>
      )}
    </>
  );
}