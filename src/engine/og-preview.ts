import type { CheerioAPI } from 'cheerio';
import { normalizeInputUrl, fetchUrl } from './util';
import { loadPage, clean } from './page';
import { socialChecks, ogImageReachCheck } from './social';
import { detectPlatform, type Platform } from './sitemap-site';

/** What a shared link would show, as each platform reads it, plus the checks behind it. */
export interface OgPreviewResult {
  url: string;
  title: string;
  description: string;
  image: string;
  imageAlt: string;
  siteName: string;
  domain: string;
  card: string;
  favicon: string;
  tags: { name: string; value: string }[];
  checks: SL.Check[];
  score: number;
  snippet: string;
  /** What the page is built with: platform or framework, and for WordPress the active theme. */
  stack: SiteStack;
}

export interface SiteStack { platform: Platform; theme?: { name: string; slug: string; version?: string }; builtWith: string[] }

const absolute = (v: string, base: string) => { try { return v ? new URL(v, base).href : ''; } catch { return ''; } };
const escapeAttr = (s: string) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

/** Reads the tags a platform uses, with the same fallbacks Facebook, LinkedIn and X apply. Pure: no network. */
export function readPreview($: CheerioAPI, finalUrl: string): Omit<OgPreviewResult, 'checks' | 'score' | 'snippet' | 'stack'> {
  const og = (p: string) => clean($(`meta[property="${p}"]`).first().attr('content'));
  const tw = (n: string) => clean($(`meta[name="${n}"]`).first().attr('content'));
  const meta = (n: string) => clean($(`meta[name="${n}" i]`).first().attr('content'));
  const tags: { name: string; value: string }[] = [];
  $('meta[property^="og:"], meta[name^="twitter:"]').each((_, el) => {
    const name = $(el).attr('property') || $(el).attr('name') || '';
    const value = clean($(el).attr('content'));
    if (name && tags.length < 40) tags.push({ name, value: value.slice(0, 500) });
  });
  const icon = $('link[rel~="icon" i]').first().attr('href') || '/favicon.ico';
  return {
    url: finalUrl,
    title: og('og:title') || tw('twitter:title') || clean($('title').first().text()),
    description: og('og:description') || tw('twitter:description') || meta('description'),
    image: absolute(og('og:image') || tw('twitter:image'), finalUrl),
    imageAlt: og('og:image:alt') || tw('twitter:image:alt'),
    siteName: og('og:site_name'),
    domain: new URL(finalUrl).hostname.replace(/^www\./, ''),
    card: tw('twitter:card'),
    favicon: absolute(icon, finalUrl),
    tags,
  };
}

/** A complete, correct set of tags built from what the page already has, ready to paste into <head>. */
export function suggestTags(p: Omit<OgPreviewResult, 'checks' | 'score' | 'snippet' | 'stack'>): string {
  const title = p.title || 'Page title, under 60 characters';
  const desc = p.description || 'One or two sentences that make people want to click, 40 to 200 characters.';
  const image = p.image || `https://${p.domain}/og-image.png`;
  const lines = [
    ['property', 'og:type', 'website'], ['property', 'og:url', p.url], ['property', 'og:title', title], ['property', 'og:description', desc],
    ['property', 'og:image', image], ['property', 'og:image:width', '1200'], ['property', 'og:image:height', '630'],
    ['property', 'og:image:alt', p.imageAlt || `Preview of ${p.domain}`], ['property', 'og:site_name', p.siteName || p.domain], ['property', 'og:locale', 'en_US'],
    ['name', 'twitter:card', 'summary_large_image'], ['name', 'twitter:title', title], ['name', 'twitter:description', desc], ['name', 'twitter:image', image],
  ];
  return lines.map(([attr, name, value]) => `<meta ${attr}="${name}" content="${escapeAttr(value)}">`).join('\n');
}

/** Share score out of 100: failures cost the most, warnings less, suggestions a little. */
export function shareScore(checks: SL.Check[]): number {
  let total = 0, got = 0;
  for (const c of checks) {
    const w = c.weight ?? 1;
    total += w;
    got += w * (c.status === 'pass' ? 1 : c.status === 'info' ? 0.85 : c.status === 'warn' ? 0.5 : 0);
  }
  return total ? Math.round((got / total) * 100) : 0;
}

/** The WordPress theme a page loads files from: the folder name seen most often under /wp-content/themes/. Pure: no network. */
export function wordpressTheme(html: string): { name: string; slug: string; version?: string } | undefined {
  const counts = new Map<string, number>();
  for (const m of html.matchAll(/\/wp-content\/themes\/([a-z0-9][a-z0-9_.-]*)\//gi)) counts.set(m[1].toLowerCase(), (counts.get(m[1].toLowerCase()) || 0) + 1);
  const top = [...counts.entries()].sort((a, b) => b[1] - a[1])[0]?.[0];
  if (!top) return undefined;
  const ver = new RegExp(`/wp-content/themes/${top.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}/[^"'\\s>]*?\\?ver=([\\w.-]+)`, 'i').exec(html)?.[1];
  const name = top.replace(/[-_]+/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
  return { name, slug: top, version: ver };
}

/** A few well-known builders and plugins that change how the page is made, worth showing beside the platform. */
const BUILDERS: [RegExp, string][] = [
  [/\/wp-content\/plugins\/elementor\//i, 'Elementor'], [/\/wp-content\/plugins\/divi|et-boc|et_pb_/i, 'Divi builder'], [/wpbakery|js_composer/i, 'WPBakery'],
  [/\/wp-content\/plugins\/woocommerce\//i, 'WooCommerce'], [/\/wp-content\/plugins\/wordpress-seo\/|yoast seo/i, 'Yoast SEO'], [/rank-math|rankmath/i, 'Rank Math'],
  [/tailwind/i, 'Tailwind CSS'], [/\/bootstrap(\.min)?\.(css|js)|bootstrap@/i, 'Bootstrap'], [/\/_next\/static\//i, 'Next.js'], [/\/_nuxt\//i, 'Nuxt'],
  [/data-reactroot|react-dom/i, 'React'], [/ng-version=/i, 'Angular'], [/data-v-[0-9a-f]{6,}/i, 'Vue'], [/cdn\.shopify\.com/i, 'Shopify'],
];

export function detectStack(page: { $: CheerioAPI; html: string; headers: Record<string, string> }): SiteStack {
  const platform = detectPlatform({ html: page.html, $: page.$, headers: page.headers });
  const theme = platform.id === 'wordpress' ? wordpressTheme(page.html) : undefined;
  const builtWith = BUILDERS.filter(([re, name]) => re.test(page.html) && name !== platform.name).map(([, name]) => name).slice(0, 6);
  return { platform, theme, builtWith };
}

export async function analyseOpenGraph(input: string): Promise<OgPreviewResult> {
  const page = await loadPage(normalizeInputUrl(input));
  if (page.res.status >= 400) throw new Error(`The page answered HTTP ${page.res.status}.`);
  const preview = readPreview(page.$, page.finalUrl);
  const checks = socialChecks(page.$, page.finalUrl);
  const reach = await ogImageReachCheck(page.$, page.finalUrl, async (u) => {
    const r = await fetchUrl(u, { method: 'HEAD', timeout: 8000, readBody: false });
    return { status: r.status, headers: r.headers, bytes: r.bytes };
  }).catch(() => null);
  if (reach) checks.push(reach);
  return { ...preview, checks, score: shareScore(checks), snippet: suggestTags(preview), stack: detectStack(page) };
}
