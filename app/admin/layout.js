'use client';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useState } from 'react';
import { adm } from '@/components/AdminBits';
import { Icon } from '@/components/Icons';

const NAV = [
  ['/admin', 'chart', 'Dashboard'],
  ['/admin/orders', 'basket', 'Orders'],
  ['/admin/custom-requests', 'needle', 'Custom Requests'],
  ['/admin/products', 'yarn', 'Products'],
  ['/admin/banners', 'image', 'Banners'],
  ['/admin/campaigns', 'bow', 'Campaigns'],
  ['/admin/coupons', 'tag', 'Coupons'],
  ['/admin/settings', 'settings', 'Settings'],
];

export default function AdminLayout({ children }) {
  const path = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  if (path === '/admin/login') return <div className="admin-body">{children}</div>;

  const logout = async () => {
    await adm('logout', { method: 'POST' }).catch(() => {});
    router.push('/admin/login');
    router.refresh();
  };

  const side = (
    <aside className={'admin-side' + (open ? ' open' : '')}>
      <div className="brand" style={{ padding: '0 10px 18px' }}>
        <img src="/logo.jpg" alt="" style={{ width: 40, height: 40, borderRadius: '50%' }} />
        <span className="brand-name">Yarn Whisper</span>
      </div>
      {NAV.map(([href, icon, label]) => (
        <Link key={href} href={href} className={path === href ? 'on' : ''} onClick={() => setOpen(false)}>
          <Icon name={icon} size={17} /> {label}
        </Link>
      ))}
      <div className="spacer" />
      <a href="/" target="_blank"><Icon name="external" size={17} /> View Website</a>
      <a onClick={logout} style={{ cursor: 'pointer' }}><Icon name="logout" size={17} /> Logout</a>
    </aside>
  );

  return (
    <div className="admin-body">
      <div className="admin-mobile-bar">
        <button onClick={() => setOpen(o => !o)} aria-label="Menu"><Icon name={open ? 'close' : 'menu'} size={20} /></button>
        <strong>Yarn Whisper Admin</strong>
      </div>
      {open && <div className="admin-backdrop" onClick={() => setOpen(false)} />}
      <div className="admin-shell">
        {side}
        <div className="admin-main page-enter">{children}</div>
      </div>
    </div>
  );
}