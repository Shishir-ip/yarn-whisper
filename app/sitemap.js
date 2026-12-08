import { dbList } from '@/lib/supabase';
import { SITE_URL, isScheduledLive } from '@/lib/utils';
import { categorySlug } from '@/lib/seo';

export const revalidate = 300;
export const fetchCache = 'force-no-store';

export default async function sitemap() {
  const [products, allCampaigns] = await Promise.all([
    dbList('products', { filter: { active: true } }),
    dbList('campaigns', { filter: { active: true } }),
  ]);
  const campaigns = allCampaigns.filter(c => isScheduledLive(c));
  const categories = [...new Set(products.map(p => p.category).filter(Boolean))];
  const staticPages = ['', '/shop', '/campaigns', '/about', '/contact', '/faq', '/track', '/custom-order'].map(p => ({
    url: SITE_URL + p, changeFrequency: 'weekly', priority: p === '' ? 1 : 0.7,
  }));
  const guides = ['/crochet-price-in-bangladesh', '/crochet-flower-price-in-bangladesh', '/crochet-gifts-under-500-bangladesh'].map(p => ({
    url: SITE_URL + p, changeFrequency: 'weekly', priority: 0.9,
  }));
  return [
    ...staticPages,
    ...guides,
    ...categories.map(c => ({ url: `${SITE_URL}/category/${categorySlug(c)}`, changeFrequency: 'weekly', priority: 0.8 })),
    ...products.map(p => ({ url: `${SITE_URL}/product/${p.slug}`, lastModified: p.created_at, changeFrequency: 'weekly', priority: 0.8 })),
    ...campaigns.map(c => ({ url: `${SITE_URL}/campaigns/${c.slug}`, changeFrequency: 'weekly', priority: 0.6 })),
  ];
}