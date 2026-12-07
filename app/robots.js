import { SITE_URL } from '@/lib/utils';

export default function robots() {
  return {
    rules: [{ userAgent: '*', allow: '/', disallow: ['/admin', '/api/', '/checkout', '/cart'] }],
    sitemap: SITE_URL + '/sitemap.xml',
  };
}