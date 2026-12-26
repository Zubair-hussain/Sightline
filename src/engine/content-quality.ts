import type { CheerioAPI } from 'cheerio';
import { check } from './util';
import { clean } from './page';
import { copyOf } from './html';

/**
 * Low-value ("AI slop") content signals.
 *
 * Google does not penalize content because a machine wrote it. Its spam policy on "scaled content
 * abuse" targets pages made at scale mainly to rank, whoever or whatever wrote them. So this does not
 * try to detect AI. It measures patterns that low-effort, mass-produced pages share and that helpful
 * pages usually lack: stock phrases, flat rhythm, repetition, no specifics or first-hand detail, no
 * author, date or sources, and heavy ads or affiliate links. The result is an estimate of risk to
 * check by hand, never a verdict about who wrote a page.
 */

const STOCK = [
  "in today's fast-paced", 'in the ever-evolving', 'ever-evolving landscape', 'in the digital age', 'in this comprehensive guide',
  'delve into', 'dive into', 'dive deep', 'unlock the power', 'unlock the potential', 'game-changer', 'game changer',
  "it's important to note", 'it is important to note', "it's worth noting", 'it is worth noting', 'in conclusion', 'to sum up',
  'navigating the', 'rich tapestry', 'a testament to', 'plethora of', 'myriad of', 'look no further', 'buckle up',
  'at the end of the day', 'whether you are a', "whether you're a", 'take your', 'to the next level', 'elevate your',
  'seamless experience', 'seamlessly integrate', 'cutting-edge', 'state-of-the-art', 'robust solution', 'harness the power',
  'stay ahead of the curve', 'in the realm of', 'a wide range of', 'crucial role', 'paramount', 'embark on',
];
const GENERIC_HEADINGS = /^(introduction|conclusion|final thoughts|overview|key takeaways|frequently asked questions|faq|why (it )?matters|benefits|tips and tricks|best practices|summary|getting started|what is [\w\s-]+\?|how to [\w\s-]+\?)$/i;
const FIRST_HAND = /\b(i|we) (tested|tried|measured|ran|built|used|found|noticed|compared|installed|reviewed|benchmarked|spent)\b|\bin my (experience|testing)\b|\bour (test|tests|benchmark|results)\b/gi;

export interface ContentSignals {
  words: number;
  stockPer1000: number;
  stockFound: string[];
  sentenceCv: number;
  repeatedFourGrams: number;
  specificPer1000: number;
  firstHand: number;
  genericHeadings: number;
  headings: number;
  adUnits: number;
  affiliateLinks: number;
  hasAuthor: boolean;
  hasDate: boolean;
  hasTrustPages: boolean;
  externalSources: number;
}

function mainText($: CheerioAPI): { text: string; root: ReturnType<CheerioAPI> } {
  const root = $('article').first().length ? $('article').first() : $('main').first().length ? $('main').first() : $('body');
  const copy = copyOf($, root);
  copy.find('script,style,noscript,svg,template,nav,header,footer,aside,form,iframe,.ad,.ads,.advert,[class*="cookie"],[id*="cookie"]').remove();
  return { text: clean(copy.text()), root };
}

const words = (s: string) => s.split(/\s+/).filter((w) => /\p{L}|\d/u.test(w));

export function measureContent($: CheerioAPI, finalUrl: string): ContentSignals {
  const { text, root } = mainText($);
  const w = words(text);
  const per1000 = (n: number) => (w.length ? (n / w.length) * 1000 : 0);
  const lower = text.toLowerCase();

  const stockFound = STOCK.filter((p) => lower.includes(p));
  const stockHits = STOCK.reduce((a, p) => a + (lower.split(p).length - 1), 0);

  const sentences = text.split(/(?<=[.!?])\s+/).map((s) => words(s).length).filter((n) => n >= 3);
  const mean = sentences.reduce((a, b) => a + b, 0) / Math.max(1, sentences.length);
  const sd = Math.sqrt(sentences.reduce((a, b) => a + (b - mean) ** 2, 0) / Math.max(1, sentences.length));
  const sentenceCv = mean ? sd / mean : 0;

  const tokens = w.map((x) => x.toLowerCase().replace(/[^\p{L}\d']/gu, '')).filter(Boolean);
  const grams = new Map<string, number>();
  for (let i = 0; i + 4 <= tokens.length; i++) { const g = tokens.slice(i, i + 4).join(' '); grams.set(g, (grams.get(g) ?? 0) + 1); }
  const repeated = [...grams.values()].filter((c) => c > 1).reduce((a, c) => a + c, 0);
  const repeatedFourGrams = grams.size ? repeated / Math.max(1, tokens.length - 3) : 0;

  // Specifics: numbers, years, capitalised names inside sentences, quoted text. Real work contains them.
  const numbers = (text.match(/\b\d[\d,.]*%?\b/g) ?? []).length;
  const names = (text.match(/(?<![.!?]\s)(?<!^)\b[A-Z][a-z]{2,}(?:\s[A-Z][a-z]{2,})*\b/g) ?? []).length;
  const quotes = (text.match(/[\u201c"][^\u201d"]{8,}[\u201d"]/g) ?? []).length;
  const firstHand = (text.match(FIRST_HAND) ?? []).length;

  const headingEls = $('h2,h3').toArray().map((el) => clean($(el).text())).filter(Boolean);
  const genericHeadings = headingEls.filter((h) => GENERIC_HEADINGS.test(h)).length;

  const links = copyOf($, root).find('a[href]').toArray().map((el) => ({ href: $(el).attr('href') ?? '', rel: ($(el).attr('rel') ?? '').toLowerCase() }));
  let host = '';
  try { host = new URL(finalUrl).hostname.replace(/^www\./, ''); } catch { /* keep empty */ }
  const external = links.filter((l) => { try { const u = new URL(l.href, finalUrl); return /^https?:$/.test(u.protocol) && u.hostname.replace(/^www\./, '') !== host; } catch { return false; } });
  const affiliateLinks = external.filter((l) => /sponsored/.test(l.rel) || /[?&](tag|aff|affid|aff_id|ref|partner|utm_medium=affiliate)=/i.test(l.href) || /amzn\.to|amazon\.[a-z.]+\/.*[?&]tag=|shareasale|awin1|impact\.com|clickbank/i.test(l.href)).length;
  const adUnits = $('ins.adsbygoogle, [id^="google_ads"], [class*="ad-slot"], [class*="adunit"], [data-ad-slot]').length;
  const sources = external.filter((l) => !/sponsored|nofollow/.test(l.rel) && !/[?&](tag|aff|ref)=/i.test(l.href)).length;

  const hasAuthor = !!$('[rel="author"], [itemprop="author"], meta[name="author"][content], meta[property="article:author"][content], .author, .byline, [class*="byline"], [class*="author-name"]').length
    || /\b(by|written by|author)\s+[A-Z][a-z]+/.test(text.slice(0, 600));
  const hasDate = !!$('time[datetime], meta[property="article:published_time"], meta[itemprop="datePublished"], [itemprop="dateModified"]').length;
  const labels = $('a[href]').toArray().map((el) => `${$(el).text()} ${$(el).attr('href')}`.toLowerCase()).join(' ');
  const hasTrustPages = /about/.test(labels) && /(contact|privacy|terms)/.test(labels);

  return {
    words: w.length,
    stockPer1000: +per1000(stockHits).toFixed(2), stockFound,
    sentenceCv: +sentenceCv.toFixed(2), repeatedFourGrams: +repeatedFourGrams.toFixed(3),
    specificPer1000: +per1000(numbers + names + quotes).toFixed(1), firstHand,
    genericHeadings, headings: headingEls.length, adUnits, affiliateLinks,
    hasAuthor, hasDate, hasTrustPages, externalSources: sources,
  };
}

export type Risk = 'low' | 'medium' | 'high';

export function assess(s: ContentSignals): { points: number; risk: Risk; reasons: string[]; good: string[] } {
  const reasons: string[] = [];
  const good: string[] = [];
  let points = 0;
  const add = (n: number, why: string) => { points += n; reasons.push(why); };

  if (s.stockPer1000 >= 4) add(3, `Stock phrases are frequent (${s.stockPer1000} per 1,000 words): ${s.stockFound.slice(0, 5).map((p) => `"${p}"`).join(', ')}.`);
  else if (s.stockPer1000 >= 1.5) add(1, `Some stock phrases (${s.stockFound.slice(0, 4).map((p) => `"${p}"`).join(', ')}).`);
  if (s.words >= 250 && s.sentenceCv < 0.35) add(2, `Sentences are almost all the same length (variation ${s.sentenceCv}); natural writing varies more.`);
  if (s.repeatedFourGrams > 0.06) add(2, `${Math.round(s.repeatedFourGrams * 100)}% of the text repeats four-word phrases seen elsewhere on the page.`);
  if (s.words >= 300 && s.specificPer1000 < 25 && s.firstHand === 0) add(3, 'Few concrete specifics (numbers, names, quotes) and no first-hand detail such as "we tested" or "in my experience".');
  else if (s.words >= 300 && s.firstHand === 0) add(1, 'No first-hand experience is described (what was tested, measured or built).');
  if (s.headings >= 4 && s.genericHeadings / s.headings >= 0.5) add(1, `${s.genericHeadings} of ${s.headings} headings are generic ("Introduction", "Conclusion", "Key takeaways").`);
  if (s.words >= 300 && !s.hasAuthor) add(1, 'No author or byline.');
  if (s.words >= 300 && !s.hasDate) add(1, 'No published or updated date.');
  if (s.words >= 600 && s.externalSources === 0) add(1, 'No links to outside sources.');
  if (s.adUnits >= 4 || (s.words > 0 && s.adUnits / (s.words / 500) >= 2)) add(2, `Very ad-dense: ${s.adUnits} ad unit(s) for ${s.words} words.`);
  if (s.affiliateLinks >= 5) add(2, `${s.affiliateLinks} affiliate or sponsored links on one page; check they are disclosed and the content is genuinely useful.`);

  if (s.firstHand > 0) good.push('describes first-hand testing or experience');
  if (s.hasAuthor) good.push('names an author');
  if (s.hasDate) good.push('shows a date');
  if (s.externalSources >= 3) good.push('cites outside sources');
  if (s.specificPer1000 >= 40) good.push('is rich in concrete detail');
  points -= Math.min(2, good.length >= 3 ? 2 : good.length >= 2 ? 1 : 0);

  return { points, risk: points >= 8 ? 'high' : points >= 4 ? 'medium' : 'low', reasons, good };
}

/** Checks for the SEO audit. Thin pages are skipped: too little text to judge. */
export function contentQualityChecks($: CheerioAPI, finalUrl: string): SL.Check[] {
  const s = measureContent($, finalUrl);
  if (s.words < 150) {
    return [check('quality.overall', 'Low-value content signals', 'info', `Only ${s.words} words of main text, too little to assess.`, { weight: 0.5 })];
  }
  const a = assess(s);
  const disclaimer = ' This is an estimate from writing patterns, not proof of how the page was made. Google does not penalize content for being machine-written; it acts on content made at scale mainly to rank.';
  const fix = 'Add what only you can: your own tests and numbers, named sources, an author with a bio, dates, and cut filler phrases. Publish fewer, more useful pages.';
  if (a.risk === 'low') {
    return [check('quality.overall', 'Low-value content signals', 'pass', `Low risk (score ${a.points}).${a.good.length ? ' The page ' + a.good.join(', ') + '.' : ''}`, { weight: 1.5 })];
  }
  return [check('quality.overall', 'Low-value content signals', a.risk === 'high' ? 'fail' : 'warn', `${a.risk === 'high' ? 'High' : 'Medium'} risk (score ${a.points}) of reading like mass-produced, low-effort content.${disclaimer}`, { weight: 1.5, items: a.reasons, fix })];
}
