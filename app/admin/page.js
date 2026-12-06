'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { adm } from '@/components/AdminBits';
import { STATUS_META, tk } from '@/lib/utils';

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [err, setErr] = useState('');
  useEffect(() => { adm('stats').then(setStats).catch(e => setErr(e.message)); }, []);

  if (err) return (
    <div className="empty"><span className="big">🔌</span><h3>Database not connected</h3><p>{err}</p></div>
  );
  if (!stats) return <div className="empty"><span className="big">🧶</span><h3>Loading…</h3></div>;

  return (
    <>
      <div className="admin-head"><h1>Dashboard</h1><Link href="/admin/products" className="btn btn-sm">+ Add Product</Link></div>
      <div className="stat-grid">
        <div className="stat-card"><div className="n">{stats.orders}</div><div className="l">Total Orders</div></div>
        <div className="stat-card"><div className="n">{tk(stats.revenue)}</div><div className="l">Revenue (excl. cancelled)</div></div>
        <div className="stat-card"><div className="n">{stats.pending}</div><div className="l">Pending Orders</div></div>
        <div className="stat-card"><div className="n">{stats.products}</div><div className="l">Products</div></div>
        <div className="stat-card"><div className="n">{stats.activeCampaigns}</div><div className="l">Live Campaigns</div></div>
      </div>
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
        <div className="empty"><span className="big">🧺</span><h3>No orders yet</h3><p>They'll appear here the moment someone orders.</p></div>
      )}
    </>
  );
}