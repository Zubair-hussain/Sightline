import type { MetadataRoute } from 'next';
import { SITE_URL } from '@/lib/content';
import { getPosts, postPath } from '@/lib/blogger';
import { GUIDES, guidePath } from '@/lib/guides';
import { LANGUAGES } from '@engine/details';

export const revalidate = 600;

/**
 * The day each page's content last changed. Update a page's date when you edit that page.
 * Never use the build time here: Google ignores lastmod once it stops matching real changes.
 * Guides and blog posts carry their own dates.
 */
const UPDATED = {
  '/': '2026-12-25',
  '/app': '2026-12-10',
  '/glossary': '2026-12-10',
  '/tools/ranking-intelligence': '2026-12-25',
  '/tools/og-checker': '2026-12-15',
  '/feedback': '2026-12-29',
  '/package': '2027-01-01',
  '/package/details': '2027-01-01',
  '/news/website-audit-tools-compared': '2026-12-23',
  '/news': '2026-12-25',
  '/tools/sitemap-generator': '2026-12-10',
  '/weekly-report': '2026-12-15',
  '/tools/search-lab': '2026-12-25',
  '/terms': '2026-12-04',
  '/privacy': '2026-12-23',
  '/llms.txt': '2026-12-25',
} as const;

const updated = (path: keyof typeof UPDATED): Date => new Date(UPDATED[path]);

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const posts = await getPosts().catch(() => []);
  return [
    { url: `${SITE_URL}/`, lastModified: updated('/'), changeFrequency: 'weekly', priority: 1 },
    { url: `${SITE_URL}/app`, lastModified: updated('/app'), changeFrequency: 'monthly', priority: 0.8 },
    { url: `${SITE_URL}/blogs`, lastModified: posts.length ? new Date(Math.max(...posts.map((p) => Date.parse(p.updated)))) : undefined, changeFrequency: 'daily', priority: 0.7 },
    ...posts.map((p) => ({ url: `${SITE_URL}${postPath(p)}`, lastModified: new Date(p.updated), changeFrequency: 'monthly' as const, priority: 0.6 })),
    { url: `${SITE_URL}/guides`, lastModified: new Date(GUIDES.map((g) => g.updated).sort().at(-1)!), changeFrequency: 'monthly', priority: 0.7 },
    ...GUIDES.map((g) => ({ url: `${SITE_URL}${guidePath(g)}`, lastModified: new Date(g.updated), changeFrequency: 'monthly' as const, priority: 0.7 })),
    { url: `${SITE_URL}/glossary`, lastModified: updated('/glossary'), changeFrequency: 'monthly', priority: 0.7 },
    { url: `${SITE_URL}/tools/ranking-intelligence`, lastModified: updated('/tools/ranking-intelligence'), changeFrequency: 'monthly', priority: 0.6 },
    { url: `${SITE_URL}/tools/og-checker`, lastModified: updated('/tools/og-checker'), changeFrequency: 'monthly', priority: 0.8 },
    { url: `${SITE_URL}/feedback`, lastModified: updated('/feedback'), changeFrequency: 'yearly', priority: 0.3 },
    { url: `${SITE_URL}/package`, lastModified: updated('/package'), changeFrequency: 'monthly', priority: 0.7 },
    ...['', ...LANGUAGES.map((l) => `/${l.slug}`)].map((p) => ({ url: `${SITE_URL}/package/details${p}`, lastModified: updated('/package/details'), changeFrequency: 'monthly' as const, priority: 0.5 })),
    { url: `${SITE_URL}/news/website-audit-tools-compared`, lastModified: updated('/news/website-audit-tools-compared'), changeFrequency: 'monthly', priority: 0.8 },
    { url: `${SITE_URL}/news`, lastModified: updated('/news'), changeFrequency: 'weekly', priority: 0.7 },
    { url: `${SITE_URL}/tools/sitemap-generator`, lastModified: updated('/tools/sitemap-generator'), changeFrequency: 'monthly', priority: 0.8 },
    { url: `${SITE_URL}/weekly-report`, lastModified: updated('/weekly-report'), changeFrequency: 'monthly', priority: 0.7 },
    { url: `${SITE_URL}/tools/search-lab`, lastModified: updated('/tools/search-lab'), changeFrequency: 'monthly', priority: 0.6 },
    { url: `${SITE_URL}/terms`, lastModified: updated('/terms'), changeFrequency: 'monthly', priority: 0.3 },
    { url: `${SITE_URL}/privacy`, lastModified: updated('/privacy'), changeFrequency: 'monthly', priority: 0.3 },
    { url: `${SITE_URL}/llms.txt`, lastModified: updated('/llms.txt'), changeFrequency: 'monthly', priority: 0.3 },
  ];
}
