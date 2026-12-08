import type { CrawledPage } from './site';

/**
 * Builds a sitemap.xml from the pages an audit crawled, so a brand-new site that has none can publish one.
 * Only pages that search engines should index are listed: same host, HTTP 200, not noindex, deduplicated
 * and without tracking parameters or fragments.
 */

export interface GeneratedSitemap {
  xml: string;
  urls: string[];
  /** Pages the crawl saw but left out, with the reason, so the owner can see why a URL is missing. */
  skipped: { url: string; reason: string }[];
}

const TRACKING = /^(utm_[a-z]+|gclid|fbclid|msclkid|mc_[a-z]+|ref|ref_src)$/i;
const MAX_URLS = 50_000;

const escapeXml = (s: string): string =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&apos;');

/** The address a page should be listed under: no fragment, no tracking parameters, no trailing "index.html". */
export function sitemapLoc(raw: string): string | null {
  try {
    const u = new URL(raw);
    if (u.protocol !== 'https:' && u.protocol !== 'http:') return null;
    u.hash = '';
    for (const key of [...u.searchParams.keys()]) if (TRACKING.test(key)) u.searchParams.delete(key);
    u.pathname = u.pathname.replace(/\/index\.html?$/i, '/');
    return u.toString();
  } catch { return null; }
}

/** Priority by depth: the home page first, then shallower pages ahead of deep ones. */
export function priorityFor(loc: string): string {
  const depth = new URL(loc).pathname.split('/').filter(Boolean).length;
  return depth === 0 ? '1.0' : depth === 1 ? '0.8' : depth === 2 ? '0.6' : '0.4';
}

export function generateSitemap(origin: string, pages: Pick<CrawledPage, 'url' | 'status' | 'noindex'>[], now = new Date()): GeneratedSitemap {
  const host = new URL(origin).host;
  const seen = new Set<string>();
  const urls: string[] = [];
  const skipped: GeneratedSitemap['skipped'] = [];
  for (const p of pages) {
    const loc = sitemapLoc(p.url);
    if (!loc) { skipped.push({ url: p.url, reason: 'not a web address' }); continue; }
    if (new URL(loc).host !== host) { skipped.push({ url: p.url, reason: 'different host' }); continue; }
    if (p.status !== 200) { skipped.push({ url: p.url, reason: `HTTP ${p.status}` }); continue; }
    if (p.noindex) { skipped.push({ url: p.url, reason: 'noindex' }); continue; }
    if (seen.has(loc)) continue;
    seen.add(loc);
    urls.push(loc);
    if (urls.length >= MAX_URLS) break;
  }
  const home = sitemapLoc(origin + '/');
  urls.sort((a, b) => (a === home ? -1 : b === home ? 1 : a.split('/').length - b.split('/').length || a.localeCompare(b)));
  const day = now.toISOString().slice(0, 10);
  const body = urls.map((loc) => `  <url>\n    <loc>${escapeXml(loc)}</loc>\n    <lastmod>${day}</lastmod>\n    <priority>${priorityFor(loc)}</priority>\n  </url>`).join('\n');
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${body}\n</urlset>\n`;
  return { xml, urls, skipped };
}
