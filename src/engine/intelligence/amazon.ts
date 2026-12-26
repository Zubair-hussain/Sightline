import { check, scoreChecks, summarize } from '../util';
import { IntegrationError, timedFetch, type Fetch } from './fetcher';
import { strip } from './serp';

/**
 * Amazon listing audit. Amazon refuses ordinary page requests, so the product data comes from Apify's
 * "Amazon Product Scraper" Actor (https://apify.com/junglee/amazon-crawler), paid per product by the owner of
 * APIFY_TOKEN. A run takes longer than one web request may, so it is started first and collected afterwards.
 */
const API = 'https://api.apify.com/v2';
/** junglee/amazon-crawler. Pinned: the input and output below belong to this Actor only. */
export const AMAZON_ACTOR_ID = 'BG3WDrGdteHgZgbPK';
const RUN_TIMEOUT_SECS = 180;

export interface AmazonEnv { APIFY_TOKEN?: string; APIFY_MAX_CHARGE_USD?: string }

export const MARKETPLACES = ['com', 'ca', 'com.mx', 'com.br', 'co.uk', 'de', 'fr', 'it', 'es', 'nl', 'se', 'pl', 'com.be', 'ie', 'com.tr', 'ae', 'sa', 'eg', 'in', 'co.jp', 'com.au', 'sg'] as const;
export type Marketplace = (typeof MARKETPLACES)[number];

export interface AmazonProduct { asin: string; marketplace: Marketplace; url: string }

/** Accepts a product link or a bare ASIN and rebuilds the address, so nothing else in the input reaches Apify. */
export function parseAmazonProduct(input: string, marketplace = 'com'): AmazonProduct {
  const text = input.trim();
  let asin = /^(B[0-9A-Z]{9}|\d{9}[\dX])$/i.exec(text)?.[1];
  let market = marketplace;
  if (!asin && text.length <= 2000) {
    let url: URL | null = null;
    try { url = new URL(/^https?:\/\//i.test(text) ? text : `https://${text}`); } catch { /* reported below */ }
    const site = url && /^(?:www\.|m\.|smile\.)?amazon\.([a-z.]+)$/.exec(url.hostname)?.[1];
    if (url && site) {
      asin = /\/(?:dp|gp\/product|gp\/aw\/d)\/([0-9A-Z]{10})(?:\/|$)/i.exec(url.pathname)?.[1];
      market = site;
    }
  }
  if (!asin) throw new IntegrationError('Enter an Amazon product link or a 10-character ASIN, for example B09X7MPX8L.', 400);
  if (!MARKETPLACES.includes(market as Marketplace)) throw new IntegrationError(`Unknown Amazon marketplace. Use one of: ${MARKETPLACES.join(', ')}.`, 400);
  asin = asin.toUpperCase();
  return { asin, marketplace: market as Marketplace, url: `https://www.amazon.${market}/dp/${asin}` };
}

/** The most one product may cost. The default is far above the usual price and still small. */
export function maxChargeUsd(env: AmazonEnv): number {
  const n = Number(env.APIFY_MAX_CHARGE_USD || 0.05);
  if (!Number.isFinite(n) || n <= 0 || n > 5) throw new IntegrationError('APIFY_MAX_CHARGE_USD must be a number above 0 and at most 5.', 503);
  return n;
}

async function apify(f: Fetch, env: AmazonEnv, path: string, waitSecs: number, body?: unknown): Promise<unknown> {
  if (!env.APIFY_TOKEN?.trim()) throw new IntegrationError('APIFY_TOKEN is not set.', 503);
  let res: Awaited<ReturnType<Fetch>>;
  try {
    // The token goes in a header, never in the address, because addresses end up in logs.
    res = await timedFetch(f, `${API}${path}`, {
      method: body ? 'POST' : 'GET',
      headers: { authorization: `Bearer ${env.APIFY_TOKEN.trim()}`, ...(body ? { 'content-type': 'application/json' } : {}) },
      body: body ? JSON.stringify(body) : undefined,
    }, (waitSecs + 12) * 1000);
  } catch { throw new IntegrationError('Apify could not be reached. Try again in a minute.', 502); }
  if (res.status === 401 || res.status === 403) throw new IntegrationError('Apify refused the token. Check APIFY_TOKEN.', 502);
  if (res.status === 402) throw new IntegrationError('The Apify account has no credit left for this run.', 502);
  if (res.status === 404) throw new IntegrationError('That run was not found.', 404);
  if (res.status === 429) throw new IntegrationError('Apify is rate limiting requests. Try again in a minute.', 429);
  if (!res.ok) throw new IntegrationError(`Apify answered ${res.status}.`);
  return res.json();
}

interface Run { id?: string; actId?: string; status?: string; defaultDatasetId?: string }

/** Starts one paid run for one product and returns its ID. */
export async function startAmazonRun(product: AmazonProduct, env: AmazonEnv, f: Fetch = fetch as unknown as Fetch): Promise<string> {
  const q = new URLSearchParams({ timeout: String(RUN_TIMEOUT_SECS), maxTotalChargeUsd: String(maxChargeUsd(env)) });
  const { data } = (await apify(f, env, `/actors/${AMAZON_ACTOR_ID}/runs?${q}`, 0, {
    categoryOrProductUrls: [{ url: product.url }],
    maxItemsPerStartUrl: 1, maxSearchPagesPerStartUrl: 1, maxProductVariantsAsSeparateResults: 0, maxOffers: 0,
    scrapeSellers: false, scrapeProductVariantPrices: false, scrapeProductDetails: true, proxyCountry: 'AUTO_SELECT_PROXY_COUNTRY',
  })) as { data?: Run };
  if (!data?.id) throw new IntegrationError('Apify did not start the run.');
  return data.id;
}

export type AmazonResult = { status: 'running' } | { status: 'done'; report: AmazonReport };

/** Waits up to `waitSecs` for a run started above, then returns its audit, or "running" if it needs longer. */
export async function readAmazonRun(runId: string, env: AmazonEnv, waitSecs = 5, f: Fetch = fetch as unknown as Fetch): Promise<AmazonResult> {
  if (!/^[A-Za-z0-9]{10,30}$/.test(runId)) throw new IntegrationError('runId is not valid.', 400);
  const wait = Math.min(60, Math.max(0, Math.floor(waitSecs)));
  const { data } = (await apify(f, env, `/actor-runs/${runId}?waitForFinish=${wait}`, wait)) as { data?: Run };
  // The token can read every run in the owner's account; this route only gives out Amazon ones.
  if (data?.actId !== AMAZON_ACTOR_ID) throw new IntegrationError('That run was not found.', 404);
  if (['READY', 'RUNNING', 'TIMING-OUT', 'ABORTING'].includes(data.status ?? '')) return { status: 'running' };
  if (data.status !== 'SUCCEEDED') throw new IntegrationError('The Amazon lookup did not finish. Try again.');
  if (!/^[A-Za-z0-9]{10,30}$/.test(data.defaultDatasetId ?? '')) throw new IntegrationError('Apify returned no result for this run.');
  const items = (await apify(f, env, `/datasets/${data.defaultDatasetId}/items?clean=true&format=json&limit=1`, 0)) as Record<string, unknown>[];
  const item = Array.isArray(items) ? items[0] : undefined;
  if (!item) throw new IntegrationError('Amazon returned no product for this link.', 404);
  if (item.error) throw new IntegrationError(item.error === 'product_not_found' ? 'Amazon has no product at this link.' : 'The product could not be read from Amazon.', item.error === 'product_not_found' ? 404 : 502);
  return { status: 'done', report: auditAmazonListing(toListing(item)) };
}

export interface AmazonListing {
  asin: string; url: string; title: string; brand: string; category: string; bullets: string[]; description: string;
  price: { value: number; currency: string } | null; inStock: boolean | null; stars: number | null; reviews: number | null;
  /** null when the scraper did not report a gallery, which is not the same as having no images. */
  images: number | null;
  image: string | null;
}

const num = (v: unknown): number | null => (typeof v === 'number' && Number.isFinite(v) ? v : null);

export function toListing(raw: Record<string, unknown>): AmazonListing {
  const price = raw.price as { value?: unknown; currency?: unknown } | null | undefined;
  const gallery = [raw.highResolutionImages, raw.galleryThumbnails].find((v): v is unknown[] => Array.isArray(v) && v.length > 0);
  const link = (v: unknown) => (typeof v === 'string' && /^https:\/\//.test(v) ? v : '');
  return {
    asin: strip(raw.asin), url: link(raw.url), title: strip(raw.title), brand: strip(raw.brand), category: strip(raw.breadCrumbs),
    bullets: (Array.isArray(raw.features) ? raw.features : []).map(strip).filter(Boolean).slice(0, 20),
    description: strip(raw.description).slice(0, 5000),
    price: num(price?.value) === null ? null : { value: num(price?.value)!, currency: strip(price?.currency) },
    inStock: typeof raw.inStock === 'boolean' ? raw.inStock : null,
    stars: num(raw.stars), reviews: num(raw.reviewsCount), images: gallery?.length ?? null, image: link(raw.thumbnailImage) || null,
  };
}

export interface AmazonReport { listing: AmazonListing; score: number | null; summary: SL.Summary; checks: SL.Check[]; note: string }

/** Scores what a shopper sees. The thresholds are Sightline's own guide, not Amazon's ranking rules. */
export function auditAmazonListing(l: AmazonListing): AmazonReport {
  const t = l.title.length;
  const odd = [...new Set(l.title.match(/[!$?_{}^¬¦]/g) ?? [])];
  const shouting = (l.title.match(/\b[A-Z]{4,}\b/g) ?? []).length > 3;
  const checks: SL.Check[] = [
    !t ? check('amazon.title', 'Title', 'fail', 'No title was found.', { weight: 3, fix: 'Add a title with the brand, the product and its main feature.' })
      : t > 200 ? check('amazon.title', 'Title', 'fail', `${t} characters. Most categories allow at most 200.`, { weight: 3, fix: 'Shorten the title to 200 characters or fewer.' })
        : t < 60 ? check('amazon.title', 'Title', 'warn', `${t} characters. There is room to say what the product is.`, { weight: 3, fix: 'Add the product type, main feature, size or quantity.' })
          : check('amazon.title', 'Title', 'pass', `${t} characters.`, { weight: 3 }),
    odd.length || shouting
      ? check('amazon.title-style', 'Title style', 'warn', odd.length ? `Contains ${odd.join(' ')}, which Amazon restricts in titles.` : 'Several words are in capitals.', { fix: 'Use plain words, normal capitals and no decorative symbols.' })
      : check('amazon.title-style', 'Title style', t ? 'pass' : 'info', t ? 'No restricted symbols or shouting.' : 'No title to check.'),
    l.bullets.length >= 5 ? check('amazon.bullets', 'Bullet points', 'pass', `${l.bullets.length} bullet points.`, { weight: 2 })
      : check('amazon.bullets', 'Bullet points', l.bullets.length ? 'warn' : 'fail', `${l.bullets.length} of 5 bullet points used.`, { weight: 2, fix: 'Use five bullet points, each starting with one benefit.' }),
    l.description ? check('amazon.description', 'Description', l.description.length < 200 ? 'warn' : 'pass', `${l.description.length} characters.`, { fix: l.description.length < 200 ? 'Explain who the product is for and how it is used.' : '' })
      : check('amazon.description', 'Description', 'info', 'No plain description was found. Listings with A+ content often have none.'),
    l.images === null ? check('amazon.images', 'Images', 'info', 'The number of images was not reported.')
      : check('amazon.images', 'Images', l.images >= 6 ? 'pass' : 'warn', `${l.images} image${l.images === 1 ? '' : 's'}.`, { weight: 2, fix: l.images >= 6 ? '' : 'Show at least six images: the product, its scale, details and use.' }),
    check('amazon.brand', 'Brand', l.brand ? 'pass' : 'warn', l.brand || 'No brand is shown.', { fix: l.brand ? '' : 'Fill in the brand field.' }),
    check('amazon.category', 'Category', l.category ? 'pass' : 'warn', l.category || 'No category path is shown.', { fix: l.category ? '' : 'Assign the most specific category that fits.' }),
    l.inStock === null ? check('amazon.stock', 'Availability', 'info', 'Availability was not reported.')
      : check('amazon.stock', 'Availability', l.inStock ? 'pass' : 'fail', l.inStock ? 'In stock.' : 'Not available to buy.', { weight: 2, fix: l.inStock ? '' : 'Restock, or check that the offer is active.' }),
    l.price ? check('amazon.price', 'Price', 'pass', `${l.price.currency}${l.price.value}`)
      : check('amazon.price', 'Price', 'info', 'No price was shown for the delivery location that was checked.'),
    l.stars === null ? check('amazon.rating', 'Rating', 'info', 'No rating yet.')
      : check('amazon.rating', 'Rating', l.stars >= 4 ? 'pass' : l.stars >= 3.5 ? 'warn' : 'fail', `${l.stars} of 5 from ${l.reviews ?? 0} reviews.`, { weight: 2, fix: l.stars >= 4 ? '' : 'Read the 1 to 3 star reviews and fix the complaint that repeats most.' }),
  ];
  return { listing: l, score: scoreChecks(checks), summary: summarize(checks), checks, note: 'A guide to how complete the listing looks, using Sightline’s own thresholds. It does not predict Amazon search rank.' };
}
