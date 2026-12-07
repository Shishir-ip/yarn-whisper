import Link from 'next/link';
import { notFound } from 'next/navigation';
import { sb, dbList } from '@/lib/supabase';
import Gallery from '@/components/Gallery';
import ProductActions from '@/components/ProductActions';
import ProductCard from '@/components/ProductCard';
import Reveal from '@/components/Reveal';
import { YarnBall } from '@/components/YarnDecor';
import { Icon } from '@/components/Icons';
import { effectivePrice, tk } from '@/lib/utils';

export default async function ProductPage({ params }) {
  const { slug } = await params;
  const s = sb();
  let product = null;
  if (s) {
    const { data } = await s.from('products').select('*').eq('slug', slug).eq('active', true).maybeSingle();
    product = data;
  }
  if (!product) notFound();

  const all = await dbList('products', { filter: { active: true } });
  const related = all.filter(p => p.id !== product.id && p.category === product.category).slice(0, 4);
  const price = effectivePrice(product);
  const hasDiscount = Number(product.discount_percent) > 0;

  return (
    <div className="page-enter section" style={{ overflow: 'hidden' }}>
      <YarnBall className="float-b" size={70} style={{ top: 40, right: '2%' }} />
      <div className="container">
        <p style={{ fontSize: '.88rem', color: '#97765c', marginBottom: 22 }}>
          <Link href="/">Home</Link> · <Link href="/shop">Shop</Link> · <span style={{ color: 'var(--brown)' }}>{product.name}</span>
        </p>
        <div className="pd">
          <Gallery images={product.images} name={product.name} />
          <div className="pd-info">
            <span className="pcard-cat">{product.category || 'Handmade'}</span>
            <h1>{product.name}</h1>
            <div className="pd-price">
              <span className="price-now">{tk(price)}</span>
              {hasDiscount && <>
                <span className="price-was" style={{ fontSize: '1.1rem' }}>{tk(product.price)}</span>
                <span className="save-pill">Save {product.discount_percent}%</span>
              </>}
            </div>
            <p className="pd-desc">{product.description || 'A lovingly handmade crochet piece, crafted stitch by stitch.'}</p>
            <ProductActions product={product} />
            <div className="pd-meta">
              <span><Icon name="yarn" size={15} /> 100% handmade — slight variations make your piece unique</span>
              <span><Icon name="truck" size={15} /> Delivery all over Bangladesh</span>
              <span><Icon name="chat" size={15} /> We'll contact you after ordering to confirm details</span>
              {product.stock !== null && product.stock !== undefined && Number(product.stock) > 0 &&
                <span><Icon name="check" size={15} /> {product.stock} ready to ship</span>}
            </div>
          </div>
        </div>

        {related.length > 0 && (
          <div style={{ marginTop: 70 }}>
            <Reveal className="section-head">
              <span className="script">you may also love</span>
              <h2>More from {product.category}</h2>
            </Reveal>
            <div className="grid-products">
              {related.map((p, i) => <Reveal key={p.id} delay={i * 70}><ProductCard product={p} /></Reveal>)}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}