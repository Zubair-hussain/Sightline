import type { MetadataRoute } from 'next';
import { SITE_URL } from '@/lib/content';
import { getPosts, postPath } from '@/lib/blogger';
import { GUIDES, guidePath } from '@/lib/guides';

export const revalidate = 600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();
  const posts = await getPosts().catch(() => []);
  return [
    { url: `${SITE_URL}/`, lastModified: now, changeFrequency: 'weekly', priority: 1 },
    { url: `${SITE_URL}/app`, lastModified: now, changeFrequency: 'monthly', priority: 0.8 },
    { url: `${SITE_URL}/blogs`, lastModified: posts[0] ? new Date(posts[0].updated) : now, changeFrequency: 'daily', priority: 0.7 },
    ...posts.map((p) => ({ url: `${SITE_URL}${postPath(p)}`, lastModified: new Date(p.updated), changeFrequency: 'monthly' as const, priority: 0.6 })),
    { url: `${SITE_URL}/guides`, lastModified: new Date(GUIDES.map((g) => g.updated).sort().at(-1)!), changeFrequency: 'monthly', priority: 0.7 },
    ...GUIDES.map((g) => ({ url: `${SITE_URL}${guidePath(g)}`, lastModified: new Date(g.updated), changeFrequency: 'monthly' as const, priority: 0.7 })),
    { url: `${SITE_URL}/glossary`, lastModified: now, changeFrequency: 'monthly', priority: 0.7 },
    { url: `${SITE_URL}/tools/ranking-intelligence`, lastModified: now, changeFrequency: 'monthly', priority: 0.6 },
    { url: `${SITE_URL}/tools/og-checker`, lastModified: now, changeFrequency: 'monthly', priority: 0.8 },
    { url: `${SITE_URL}/package`, lastModified: now, changeFrequency: 'monthly', priority: 0.7 },
    { url: `${SITE_URL}/news/website-audit-tools-compared`, lastModified: new Date('2026-12-23'), changeFrequency: 'monthly', priority: 0.8 },
    { url: `${SITE_URL}/news`, lastModified: now, changeFrequency: 'weekly', priority: 0.7 },
    { url: `${SITE_URL}/tools/sitemap-generator`, lastModified: now, changeFrequency: 'monthly', priority: 0.8 },
    { url: `${SITE_URL}/weekly-report`, lastModified: now, changeFrequency: 'monthly', priority: 0.7 },
    { url: `${SITE_URL}/tools/search-lab`, lastModified: now, changeFrequency: 'monthly', priority: 0.6 },
    { url: `${SITE_URL}/terms`, lastModified: now, changeFrequency: 'monthly', priority: 0.3 },
    { url: `${SITE_URL}/privacy`, lastModified: now, changeFrequency: 'monthly', priority: 0.3 },
    { url: `${SITE_URL}/llms.txt`, lastModified: now, changeFrequency: 'monthly', priority: 0.3 },
  ];
}
