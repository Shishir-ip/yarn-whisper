import { notFound } from 'next/navigation';
import { sb, dbList } from '@/lib/supabase';
import ProductCard from '@/components/ProductCard';
import Reveal from '@/components/Reveal';

export default async function CampaignPage({ params }) {
  const { slug } = await params;
  const s = sb();
  let campaign = null;
  if (s) {
    const { data } = await s.from('campaigns').select('*').eq('slug', slug).eq('active', true).maybeSingle();
    campaign = data;
  }
  if (!campaign) notFound();
  const all = await dbList('products', { filter: { active: true } });
  const ids = campaign.product_ids || [];
  const products = ids.map(id => all.find(p => p.id === id)).filter(Boolean);

  return (
    <div className="page-enter section">
      <div className="container">
        <div className="camp-hero">
          <img src={campaign.banner_image || '/cover.jpg'} alt={campaign.name} />
          <div className="overlay">
            <span className="script" style={{ color: '#e8c9a8', fontSize: '1.5rem' }}>limited collection</span>
            <h1>{campaign.name}</h1>
            <p>{campaign.description}</p>
          </div>
        </div>
        {products.length ? (
          <div className="grid-products">
            {products.map((p, i) => <Reveal key={p.id} delay={(i % 4) * 70}><ProductCard product={p} /></Reveal>)}
          </div>
        ) : (
          <div className="empty">
            <span className="big">🧶</span>
            <h3>Pieces for this collection are coming soon</h3>
          </div>
        )}
      </div>
    </div>
  );
}