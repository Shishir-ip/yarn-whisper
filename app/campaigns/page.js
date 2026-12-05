import Link from 'next/link';
import { dbList } from '@/lib/supabase';
import Reveal from '@/components/Reveal';
import { CrochetFlower } from '@/components/YarnDecor';

export const metadata = { title: 'Campaigns' };

export default async function Campaigns() {
  const campaigns = await dbList('campaigns', { filter: { active: true } });
  return (
    <div className="page-enter section" style={{ overflow: 'hidden' }}>
      <CrochetFlower className="float-a" size={72} style={{ top: 30, right: '3%' }} />
      <div className="container">
        <div className="section-head">
          <span className="script">special collections</span>
          <h2>Campaigns</h2>
          <p>Limited collections and seasonal offers — curated with love.</p>
        </div>
        {campaigns.length ? (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 26 }}>
            {campaigns.map((c, i) => (
              <Reveal key={c.id} delay={i * 80}>
                <Link href={'/campaigns/' + c.slug} className="camp-card" style={{ display: 'block' }}>
                  <div className="img"><img src={c.banner_image || '/cover.jpg'} alt={c.name} /></div>
                  <div className="body">
                    <h3>{c.name}</h3>
                    <p style={{ color: '#8a6a52', fontSize: '.93rem', margin: '8px 0 14px' }}>{c.description}</p>
                    <span className="btn btn-sm">Shop This Collection →</span>
                  </div>
                </Link>
              </Reveal>
            ))}
          </div>
        ) : (
          <div className="empty">
            <span className="big">🎀</span>
            <h3>No live campaigns right now</h3>
            <p>Follow our Facebook page to hear about new collections first.</p>
          </div>
        )}
      </div>
    </div>
  );
}