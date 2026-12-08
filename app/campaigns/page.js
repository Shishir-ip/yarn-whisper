import Link from 'next/link';
import { dbList } from '@/lib/supabase';
import { isScheduledLive } from '@/lib/utils';
import Reveal from '@/components/Reveal';
import Empty from '@/components/Empty';
import { CrochetFlower } from '@/components/YarnDecor';
import Img from '@/components/Img';

export const metadata = { title: 'Campaigns', description: 'Limited crochet collections and seasonal offers from Yarn Whisper — handmade flowers, clips and keepsakes.' };
export const revalidate = 60;

export default async function Campaigns() {
  const campaigns = (await dbList('campaigns', { filter: { active: true } })).filter(c => isScheduledLive(c));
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
                  <div className="img"><Img src={c.banner_image || '/cover.jpg'} alt={c.name} width={1696} height={624} sizes="(max-width: 720px) 100vw, 380px" /></div>
                  <div className="body">
                    <h3>{c.name}</h3>
                    <p style={{ color: '#8a6a52', fontSize: '.93rem', margin: '8px 0 14px' }}>{c.description}</p>
                    <span className="btn btn-sm">Shop this collection</span>
                  </div>
                </Link>
              </Reveal>
            ))}
          </div>
        ) : (
          <Empty icon="bow" title="No live campaigns right now">
            Follow our Facebook page to hear about new collections first.
          </Empty>
        )}
      </div>
    </div>
  );
}