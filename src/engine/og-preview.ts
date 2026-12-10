import type { CheerioAPI } from 'cheerio';
import { normalizeInputUrl, fetchUrl } from './util';
import { loadPage, clean } from './page';
import { socialChecks, ogImageReachCheck } from './social';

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
}

const absolute = (v: string, base: string) => { try { return v ? new URL(v, base).href : ''; } catch { return ''; } };
const escapeAttr = (s: string) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

/** Reads the tags a platform uses, with the same fallbacks Facebook, LinkedIn and X apply. Pure: no network. */
export function readPreview($: CheerioAPI, finalUrl: string): Omit<OgPreviewResult, 'checks' | 'score' | 'snippet'> {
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
export function suggestTags(p: Omit<OgPreviewResult, 'checks' | 'score' | 'snippet'>): string {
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
  return { ...preview, checks, score: shareScore(checks), snippet: suggestTags(preview) };
}
