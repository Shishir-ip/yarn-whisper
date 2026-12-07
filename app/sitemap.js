import { dbList } from '@/lib/supabase';
import { SITE_URL } from '@/lib/utils';

export const revalidate = 300;
export const fetchCache = 'force-no-store';

export default async function sitemap() {
  const [products, campaigns] = await Promise.all([
    dbList('products', { filter: { active: true } }),
    dbList('campaigns', { filter: { active: true } }),
  ]);
  const staticPages = ['', '/shop', '/campaigns', '/about', '/contact', '/faq', '/track'].map(p => ({
    url: SITE_URL + p, changeFrequency: 'weekly', priority: p === '' ? 1 : 0.7,
  }));
  return [
    ...staticPages,
    ...products.map(p => ({ url: `${SITE_URL}/product/${p.slug}`, lastModified: p.created_at, changeFrequency: 'weekly', priority: 0.8 })),
    ...campaigns.map(c => ({ url: `${SITE_URL}/campaigns/${c.slug}`, changeFrequency: 'weekly', priority: 0.6 })),
  ];
}