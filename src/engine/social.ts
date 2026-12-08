import type { CheerioAPI } from 'cheerio';
import { check } from './util';
import { clean } from './page';

const TWITTER_CARDS = new Set(['summary', 'summary_large_image', 'app', 'player']);

/**
 * Social preview checks: Open Graph (Facebook, LinkedIn, WhatsApp, Slack, Discord, iMessage) and
 * Twitter / X cards. Pure: it reads the HTML only and makes no network requests.
 */
export function socialChecks($: CheerioAPI, finalUrl: string): SL.Check[] {
  const out: SL.Check[] = [];
  const og = (p: string) => clean($(`meta[property="${p}"]`).first().attr('content'));
  const tw = (n: string) => clean($(`meta[name="${n}"]`).first().attr('content'));

  const missing = ['og:title', 'og:description', 'og:image', 'og:url'].filter((p) => !og(p));
  out.push(missing.length
    ? check('seo.og', 'Open Graph tags', missing.length > 2 ? 'fail' : 'warn', `Missing: ${missing.join(', ')}`, { fix: 'Add Open Graph tags so links render rich previews when shared.' })
    : check('seo.og', 'Open Graph tags', 'pass', 'og:title, og:description, og:image and og:url present.'));

  // Duplicate tags make some platforms pick the wrong one.
  const dupes = ['og:title', 'og:description', 'og:image', 'og:url'].filter((p) => $(`meta[property="${p}"]`).length > 1);
  if (dupes.length) out.push(check('seo.og-duplicates', 'Open Graph duplicates', 'warn', `Repeated: ${dupes.join(', ')}`, { weight: 0.5, fix: 'Keep one og:title, og:description, og:image and og:url (extra images are fine only as additional og:image entries after the first).' }));

  const title = og('og:title');
  const desc = og('og:description');
  if (title || desc) {
    const issues: string[] = [];
    if (title && (title.length < 10 || title.length > 90)) issues.push(`og:title is ${title.length} characters (aim for 10–90, ideally under 60)`);
    if (desc && (desc.length < 40 || desc.length > 200)) issues.push(`og:description is ${desc.length} characters (aim for 40–200)`);
    out.push(issues.length
      ? check('seo.og-text', 'Open Graph text length', 'warn', issues.join('; ') + '.', { weight: 0.5, items: issues, fix: 'Shorter text is not cut off in link previews; longer text is truncated by Facebook, LinkedIn and Slack.' })
      : check('seo.og-text', 'Open Graph text length', 'pass', 'Title and description fit link previews.', { weight: 0.5 }));
  }

  const image = og('og:image');
  if (image) {
    const issues: string[] = [];
    let abs = '';
    try { abs = new URL(image, finalUrl).href; } catch { issues.push('og:image is not a valid URL'); }
    if (abs && !/^https?:\/\//i.test(image)) issues.push('og:image is a relative URL; use a full https:// address');
    else if (abs.startsWith('http://')) issues.push('og:image uses http://; use https://');
    const w = Number(og('og:image:width'));
    const h = Number(og('og:image:height'));
    if (!w || !h) issues.push('og:image:width and og:image:height are not set, so some platforms fetch the image before showing a preview');
    else if (w < 600 || h < 315) issues.push(`the declared image is only ${w}×${h}; platforms show a small or no card below 600×315`);
    else if (w < 1200 || h < 630) issues.push(`the declared image is ${w}×${h}; 1200×630 gives the sharpest large preview`);
    if (!og('og:image:alt') && !tw('twitter:image:alt')) issues.push('no og:image:alt text for the preview image');
    out.push(issues.length
      ? check('seo.og-image', 'Open Graph image', issues.some((i) => /valid URL|relative|only/.test(i)) ? 'warn' : 'info', `${issues.length} suggestion(s).`, { weight: 1, items: issues, fix: 'Use an absolute https:// image of 1200×630 (ratio 1.91:1), declare its width and height, and add og:image:alt.' })
      : check('seo.og-image', 'Open Graph image', 'pass', `${abs} (${w}×${h}) with alt text.`, { weight: 1 }));
  }

  const ogUrl = og('og:url');
  if (ogUrl) {
    const canonical = $('link[rel="canonical" i]').first().attr('href');
    try {
      const a = new URL(ogUrl, finalUrl).href.replace(/\/$/, '');
      const b = new URL(canonical || finalUrl, finalUrl).href.replace(/\/$/, '');
      out.push(a === b
        ? check('seo.og-url', 'og:url matches the page', 'pass', 'og:url equals the canonical URL.', { weight: 0.5 })
        : check('seo.og-url', 'og:url matches the page', 'warn', `og:url is ${a} but the canonical is ${b}.`, { weight: 0.5, fix: 'Set og:url to the same address as the canonical link so shares and likes are counted on one URL.' }));
    } catch { out.push(check('seo.og-url', 'og:url matches the page', 'warn', 'og:url is not a valid URL.', { weight: 0.5 })); }
  }

  const extras = [!og('og:type') && 'og:type', !og('og:site_name') && 'og:site_name', !og('og:locale') && 'og:locale'].filter(Boolean) as string[];
  out.push(extras.length
    ? check('seo.og-extras', 'Open Graph type, site name and locale', 'info', `Not set: ${extras.join(', ')}`, { weight: 0.5, fix: 'Add og:type (website or article), og:site_name and og:locale for a more complete preview.' })
    : check('seo.og-extras', 'Open Graph type, site name and locale', 'pass', 'og:type, og:site_name and og:locale present.', { weight: 0.5 }));

  const card = tw('twitter:card');
  if (!card) out.push(check('seo.twitter', 'Twitter / X card', 'warn', 'No twitter:card meta.', { weight: 0.5, fix: 'Add <meta name="twitter:card" content="summary_large_image">. X falls back to Open Graph for the title, description and image.' }));
  else if (!TWITTER_CARDS.has(card)) out.push(check('seo.twitter', 'Twitter / X card', 'warn', `twitter:card = "${card}" is not a valid card type.`, { weight: 0.5, fix: 'Use summary, summary_large_image, app or player.' }));
  else if (card === 'summary_large_image' && !tw('twitter:image') && !image) out.push(check('seo.twitter', 'Twitter / X card', 'warn', 'summary_large_image needs an image, but neither twitter:image nor og:image is set.', { weight: 0.5, fix: 'Add twitter:image or og:image.' }));
  else out.push(check('seo.twitter', 'Twitter / X card', 'pass', `twitter:card = ${card}`, { weight: 0.5 }));

  return out;
}

const MB = 1024 * 1024;

/**
 * Does the og:image actually load, and is it a sensible size? Platforms silently drop the preview image
 * when the address returns an error, is not an image, or is too large. Network call, so it is separate from
 * socialChecks (which stays pure). Returns null when the page declares no og:image.
 */
export async function ogImageReachCheck($: CheerioAPI, finalUrl: string, fetcher: (url: string) => Promise<{ status: number; headers: Record<string, string>; bytes: number }>): Promise<SL.Check | null> {
  const raw = clean($('meta[property="og:image"]').first().attr('content'));
  if (!raw) return null;
  let abs: string;
  try { abs = new URL(raw, finalUrl).href; } catch { return null; }
  const fix = 'Serve the preview image over https with a 200 status, an image/* content type and under 8 MB (under 600 KB loads fastest in WhatsApp and Slack).';
  let res: Awaited<ReturnType<typeof fetcher>>;
  try { res = await fetcher(abs); } catch (err) {
    return check('seo.og-image-reach', 'Open Graph image loads', 'warn', `Could not fetch the image: ${(err as Error).message}`, { weight: 1, fix });
  }
  const type = (res.headers['content-type'] || '').split(';')[0].trim().toLowerCase();
  const size = Number(res.headers['content-length']) || res.bytes || 0;
  const issues: string[] = [];
  if (res.status !== 200) issues.push(`the image address returns HTTP ${res.status || 'no response'}`);
  else {
    if (type && !type.startsWith('image/')) issues.push(`the image address returns ${type}, not an image`);
    if (size > 8 * MB) issues.push(`the image is ${(size / MB).toFixed(1)} MB; Facebook ignores images over 8 MB`);
    else if (size > 0.6 * MB) issues.push(`the image is ${(size / MB).toFixed(1)} MB; WhatsApp and Slack may skip images over about 600 KB`);
    if (type === 'image/svg+xml' || type === 'image/webp' || type === 'image/avif') issues.push(`${type} is not shown by every platform; use PNG or JPEG for the preview image`);
  }
  if (!issues.length) return check('seo.og-image-reach', 'Open Graph image loads', 'pass', `${abs} returns ${type || 'an image'}${size ? ` (${Math.round(size / 1024)} KB)` : ''}.`, { weight: 1 });
  const broken = res.status !== 200 || (type && !type.startsWith('image/'));
  return check('seo.og-image-reach', 'Open Graph image loads', broken ? 'fail' : 'info', issues.join('; ') + '.', { weight: 1, items: issues, fix });
}
