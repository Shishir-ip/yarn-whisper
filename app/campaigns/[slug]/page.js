import { notFound } from 'next/navigation';
import { sb, dbList } from '@/lib/supabase';
import { isScheduledLive } from '@/lib/utils';
import ProductCard from '@/components/ProductCard';
import Reveal from '@/components/Reveal';
import Empty from '@/components/Empty';
import Img from '@/components/Img';

export const revalidate = 60;

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const s = sb();
  const { data } = s ? await s.from('campaigns').select('name,description,banner_image').eq('slug', slug).maybeSingle() : { data: null };
  if (!data) return {};
  return {
    title: data.name,
    description: (data.description || '').slice(0, 160) || 'A limited handmade crochet collection from Yarn Whisper.',
    openGraph: { images: [data.banner_image || '/cover.jpg'] },
  };
}

export default async function CampaignPage({ params }) {
  const { slug } = await params;
  const s = sb();
  let campaign = null;
  if (s) {
    const { data } = await s.from('campaigns').select('*').eq('slug', slug).eq('active', true).maybeSingle();
    campaign = data;
  }
  if (!campaign || !isScheduledLive(campaign)) notFound();
  const all = await dbList('products', { filter: { active: true } });
  const ids = campaign.product_ids || [];
  const products = ids.map(id => all.find(p => p.id === id)).filter(Boolean);

  return (
    <div className="page-enter section">
      <div className="container">
        <div className="camp-hero">
          <Img src={campaign.banner_image || '/cover.jpg'} alt={campaign.name} width={1696} height={624} sizes="100vw" />
          <div className="overlay">
            <span className="script" style={{ color: '#e8c9a8', fontSize: '1.5rem' }}>limited collection</span>
            <h1>{campaign.name}</h1>
            <p>{campaign.description}</p>
          </div>
        </div>
        {products.length ? (
          <div className="grid-products">
            {products.map((p, i) => <Reveal key={p.id} delay={(i % 4) * 80}><ProductCard product={p} /></Reveal>)}
          </div>
        ) : (
          <Empty icon="yarn" title="Pieces for this collection are coming soon" />
        )}
      </div>
    </div>
  );
}