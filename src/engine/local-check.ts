/**
 * Localhost checker: link previews, robots.txt and addresses of a site that is not online yet.
 * It only opens sites on this computer or its own network, because it asks for pages under the names of real bots.
 */
import type { CheerioAPI } from 'cheerio';
import { BOTS, type Bot } from './bots';
import { loadHtml } from './html';
import { imageSize } from './image-size';
import { detectStack, readPreview, shareScore, suggestTags } from './og-preview';
import { clean, loadPage } from './page';
import { parseRobots, parseSitemapXml, type Robots } from './site';
import { socialChecks } from './social';
import { check, fetchFile, fetchUrl, isLocalHost, normalizeInputUrl, pool, toDataUrl, type FetchedFile } from './util';

/** Stands in for the public address until it is known. */
const UNKNOWN_SITE = 'https://your-site.com';
const SITE_FIX = 'Set your public address in one place and build every link from it: metadataBase in Next.js, site in Astro, site.url in Nuxt, or an environment variable such as SITE_URL in other frameworks.';
const MB = 1024 * 1024;

const hostOf = (url: string): string => { try { return new URL(url).hostname; } catch { return ''; } };
const bare = (host: string): string => host.replace(/^www\./, '');
const isPlaceholder = (host: string): boolean => /^((www\.)?example\.(com|org|net)|(www\.)?(your|my)-?(site|domain|website|app)\.[a-z]+|(www\.)?domain\.com)$/i.test(host);

/** "3000", ":3000", "localhost:3000/about" and full addresses. Refuses sites on the internet. */
export function localAddress(input: string): string {
  const typed = input.trim();
  const url = new URL(normalizeInputUrl(/^:?\d{2,5}(\/|$)/.test(typed) ? `localhost:${typed.replace(/^:/, '')}` : typed));
  if (!isLocalHost(url.hostname)) throw new Error(`${url.hostname} is not on this computer. Enter an address such as localhost:3000. For a site that is online, use the Open Graph checker.`);
  if (url.hostname === '0.0.0.0') url.hostname = 'localhost';
  url.hash = '';
  return url.href;
}

/** What is wrong with an address that bots will read. Pure: no network. */
export function judgeAddress(value: string, site: string | null, kind: 'page' | 'file' = 'page'): { status: SL.Status; note: string } {
  const v = value.trim();
  if (!v) return { status: 'fail', note: 'It is empty.' };
  if (/\[object |\{\{|\$\{|<%|%[A-Z][A-Z_]+%|(^|[/=.])(undefined|null|NaN)([/?#&:.]|$)/.test(v)) return { status: 'fail', note: 'A variable was not filled in.' };
  if (!/^https?:\/\//i.test(v)) return { status: 'fail', note: 'It is not a full address. Start it with https:// and your domain.' };
  let url: URL;
  try { url = new URL(v); } catch { return { status: 'fail', note: 'It is not a valid address.' }; }
  if (isPlaceholder(url.hostname)) return { status: 'fail', note: `${url.hostname} is a placeholder. Use your own domain.` };
  if (isLocalHost(url.hostname)) return { status: 'warn', note: 'Only your computer can open this. It must be your public address before you deploy.' };
  if (site && kind === 'page' && bare(url.hostname) !== bare(hostOf(site))) return { status: 'fail', note: `It points to ${url.hostname}, but your site is ${hostOf(site)}.` };
  if (url.protocol === 'http:') return { status: 'warn', note: 'It uses http://. Use https://.' };
  if (url.port) return { status: 'warn', note: `It has port ${url.port}. Public sites have no port in the address.` };
  if (url.pathname.includes('//')) return { status: 'warn', note: 'It has a double slash in the path.' };
  return { status: 'pass', note: '' };
}

const KNOWN = new Set(['user-agent', 'allow', 'disallow', 'sitemap', 'crawl-delay', 'host', 'clean-param', 'content-signal', 'request-rate', 'visit-time']);

/** Mistakes in robots.txt that bots skip without telling anyone. Pure: no network. */
export function robotsMistakes(body: string): string[] {
  const out: string[] = [];
  let inGroup = false;
  for (const [i, raw] of body.slice(0, 500 * 1024).replace(/^\uFEFF/, '').split(/\r?\n/).entries()) {
    const line = raw.split('#')[0].trim();
    if (!line) continue;
    const say = (text: string) => { if (out.length < 20) out.push(`Line ${i + 1}: ${text}`); };
    const colon = line.indexOf(':');
    if (colon < 0) { say(`"${line.slice(0, 60)}" has no colon, so bots skip it.`); continue; }
    const key = line.slice(0, colon).trim().toLowerCase();
    const value = line.slice(colon + 1).trim();
    if (key === 'user-agent') { inGroup = true; if (!value) say('User-agent is empty.'); }
    else if (key === 'noindex') say('Google does not support Noindex here. Use <meta name="robots" content="noindex"> on the page.');
    else if (!KNOWN.has(key)) say(`"${key.slice(0, 40)}" is not a rule bots know. Check the spelling.`);
    else if (key === 'allow' || key === 'disallow') {
      if (!inGroup) say(`${key === 'allow' ? 'Allow' : 'Disallow'} comes before any User-agent line, so it applies to nobody.`);
      else if (value && !/^[/*]/.test(value)) say(`"${value.slice(0, 60)}" must start with /.`);
    }
  }
  return out;
}

/** Does this bot have to keep the page out of its results? Reads the robots meta tags and the X-Robots-Tag header. */
export function hasNoindex(tokens: string[], $: CheerioAPI, header = ''): boolean {
  const no = (s: string) => /\b(noindex|none)\b/i.test(s);
  const names = ['robots', ...tokens];
  if ($('meta[name]').toArray().some((el) => names.includes(($(el).attr('name') ?? '').trim().toLowerCase()) && no($(el).attr('content') ?? ''))) return true;
  // "googlebot: noindex, nofollow": a name holds for the values after it.
  let forBot = true;
  return header.split(',').some((part) => {
    const named = /^\s*([a-z][a-z0-9_-]*)\s*:/i.exec(part);
    if (named && !/^(max-|unavailable_after)/i.test(named[1])) forBot = names.includes(named[1].toLowerCase());
    return forBot && no(part);
  });
}

/** Every address on the page that search engines and link previews read. Pure: no network. */
function addressesOn($: CheerioAPI): { where: string; value: string; kind: 'page' | 'file' }[] {
  const out: { where: string; value: string; kind: 'page' | 'file' }[] = [];
  const add = (where: string, value: string | undefined, kind: 'page' | 'file' = 'page') => { if (out.length < 60) out.push({ where, value: clean(value).slice(0, 500), kind }); };
  $('link[rel="canonical" i]').each((_, el) => add('canonical', $(el).attr('href')));
  $('meta[property="og:url"]').each((_, el) => add('og:url', $(el).attr('content')));
  $('meta[property="og:image"], meta[property="og:image:secure_url"]').each((_, el) => add($(el).attr('property')!, $(el).attr('content'), 'file'));
  $('meta[name="twitter:image"], meta[property="twitter:image"]').each((_, el) => add('twitter:image', $(el).attr('content'), 'file'));
  // Language versions may live on other domains, so these are not compared with the site.
  $('link[rel="alternate" i][hreflang]').each((_, el) => add(`hreflang ${$(el).attr('hreflang')}`, $(el).attr('href'), 'file'));
  $('script[type="application/ld+json" i]').each((_, el) => {
    for (const m of $(el).text().matchAll(/"(url|@id|logo|image|item)"\s*:\s*"(https?:[^"]{1,500})"/g)) {
      const value = m[2].replace(/\\\//g, '/');
      // Structured data may name other sites, so only addresses that cannot work are listed.
      if (judgeAddress(value, null, 'file').status !== 'pass') add(`JSON-LD ${m[1]}`, value, 'file');
    }
  });
  return out;
}

const LOCAL_ORIGIN = /https?:\/\/(?:localhost|127\.0\.0\.1|0\.0\.0\.0|\[::1\])(?::\d+)?/gi;

/** Loads the preview picture: from localhost first, since a new one is not online yet, then from its own address. */
async function loadPicture(raw: string, page: URL): Promise<{ address: string; from: 'localhost' | 'internet'; file: FetchedFile } | null> {
  let url: URL;
  try { url = new URL(raw, page); } catch { return null; }
  const local = new URL(url.pathname + url.search, page.origin).href;
  const file = await fetchFile(isLocalHost(url.hostname) ? url.href : local, 10 * MB);
  const works = file.status === 200 && file.type.startsWith('image/');
  if (works || isLocalHost(url.hostname) || isPlaceholder(url.hostname)) return { address: isLocalHost(url.hostname) ? url.href : local, from: 'localhost', file };
  const online = await fetchFile(url.href, 10 * MB);
  return online.status === 200 && online.type.startsWith('image/') ? { address: url.href, from: 'internet', file: online } : { address: local, from: 'localhost', file };
}

/** The picture as it really is, compared with what platforms accept and with the size the tags claim. */
export function pictureCheck(address: string, file: Pick<FetchedFile, 'status' | 'type' | 'data' | 'tooBig' | 'error'>, claimed: { width: number; height: number }): SL.Check {
  const title = 'Preview picture loads';
  const fix = 'Use a PNG or JPEG of 1200×630 and under 600 KB, and put the same size in og:image:width and og:image:height.';
  const broken = (detail: string, how: string) => check('local.picture', title, 'fail', detail, { weight: 2, fix: how });
  if (file.error) return broken(`${address} did not answer (${file.error}).`, 'Check the address in og:image.');
  if (file.status !== 200) return broken(`${address} answers HTTP ${file.status}.`, 'Put the picture in the folder your framework serves files from (often public or static), or correct the address in og:image.');
  if (!file.type.startsWith('image/')) return broken(`${address} answers ${file.type || 'no content type'}, not a picture.`, 'Dev servers answer a missing file with your app’s page. Put the picture in the folder your framework serves files from, or correct the address in og:image.');
  if (file.tooBig) return broken('The picture is over 10 MB. Facebook ignores pictures over 8 MB.', fix);
  const issues: string[] = [];
  const size = imageSize(file.data);
  let bad = false;
  if (/svg|webp|avif/.test(file.type)) { issues.push(`${file.type} is not shown by every platform. PNG and JPEG are.`); bad = /svg/.test(file.type); }
  if (size) {
    if (size.width < 600 || size.height < 315) { issues.push(`The picture is ${size.width}×${size.height}. Below 600×315, platforms show a small card or none.`); bad = true; }
    else if (Math.abs(size.width / size.height - 1200 / 630) > 0.2) issues.push(`The picture is ${size.width}×${size.height}, so platforms cut off a part. 1200×630 fits.`);
    if (claimed.width && claimed.height && (claimed.width !== size.width || claimed.height !== size.height)) { issues.push(`The tags say ${claimed.width}×${claimed.height}, but the picture is ${size.width}×${size.height}.`); bad = true; }
  }
  if (file.data.length > 8 * MB) { issues.push(`The picture is ${(file.data.length / MB).toFixed(1)} MB. Facebook ignores pictures over 8 MB.`); bad = true; }
  else if (file.data.length > 0.6 * MB) issues.push(`The picture is ${(file.data.length / MB).toFixed(1)} MB. WhatsApp may skip pictures over about 600 KB.`);
  const what = [size && `${size.width}×${size.height}`, `${Math.max(1, Math.round(file.data.length / 1024))} KB`, file.type].filter(Boolean).join(', ');
  return issues.length
    ? check('local.picture', title, bad ? 'warn' : 'info', issues.join(' '), { weight: 2, fix })
    : check('local.picture', title, 'pass', `${address} (${what}).`, { weight: 2 });
}

const names = (list: { name: string }[]) => list.map((b) => b.name).join(', ');

export async function checkLocalSite(input: string, options: { site?: string } = {}): Promise<SL.LocalCheck> {
  const start = localAddress(input);
  const page = await loadPage(start).catch((err: Error) => {
    if (/ECONNREFUSED|ENOTFOUND|ECONNRESET|UND_ERR_SOCKET/.test(err.message)) throw new Error(`Nothing answers at ${start}. Start your dev server, then check again.`);
    if (/CERT|SELF_SIGNED|VERIFY|ERR_SSL|EPROTO/i.test(err.message)) throw new Error(`The certificate of ${start} is not trusted. Use the http:// address of your dev server.`);
    throw err;
  });
  const url = new URL(page.finalUrl);
  if (!isLocalHost(url.hostname)) throw new Error(`${start} sends visitors to ${url.origin}, which is not on this computer. Turn that redirect off while you develop.`);
  if (page.res.status >= 400) throw new Error(`${page.finalUrl} answers HTTP ${page.res.status}.`);
  const path = url.pathname + url.search;
  /** The same path on this computer. */
  const here = (address: string): string => { const u = new URL(address, url.origin); return url.origin + u.pathname + u.search; };
  const get = (address: string, bot?: Bot, readBody = true) => fetchUrl(address, { timeout: 20000, maxRedirects: 0, userAgent: bot?.userAgent, readBody });

  // ---------- robots.txt and sitemap ----------
  const robotsFile = await fetchUrl(`${url.origin}/robots.txt`, { timeout: 20000, maxRedirects: 0 });
  const robotsIsPage = robotsFile.status === 200 && /<(!doctype|html|head|body)\b/i.test(robotsFile.body.slice(0, 2000));
  const robotsText = robotsFile.status === 200 && !robotsIsPage ? robotsFile.body : null;
  const robots: Robots = parseRobots(robotsText ?? '');

  const sitemapAt = [...new Set([...robots.sitemaps.map((s) => { try { return here(s); } catch { return ''; } }), `${url.origin}/sitemap.xml`, `${url.origin}/sitemap_index.xml`])].filter(Boolean).slice(0, 4);
  let listed: string[] | null = null;
  for (const at of sitemapAt) {
    const s = await get(at);
    if (s.status !== 200 || !/<(urlset|sitemapindex)\b/i.test(s.body)) continue;
    const top = parseSitemapXml(s.body);
    listed = top.locs;
    if (top.isIndex && top.locs.length) {
      const child = await get((() => { try { return here(top.locs[0]); } catch { return at; } })());
      if (child.status === 200) listed = parseSitemapXml(child.body).locs;
    }
    break;
  }

  // ---------- addresses ----------
  const onPage = addressesOn(page.$);
  const given = options.site?.trim() ? new URL(normalizeInputUrl(options.site)).origin : null;
  if (given && isLocalHost(hostOf(given))) throw new Error('The public address must be the one visitors will use, for example https://hello.com.');
  // A broken address such as https://undefined/ must not pass for the site's own.
  const isPublic = (v: string) => judgeAddress(v, null).status !== 'fail' && !isLocalHost(hostOf(v)) && hostOf(v).includes('.');
  const found = [...onPage.filter((a) => a.kind === 'page').map((a) => a.value), ...robots.sitemaps, ...(listed ?? []).slice(0, 1)].find(isPublic);
  const site = given ?? (found ? new URL(found).origin : null);

  const addresses: SL.BotAddress[] = onPage.map((a) => ({ where: a.where, value: a.value, ...judgeAddress(a.value, site, a.kind) }));
  for (const a of addresses) {
    if (a.where !== 'canonical' || a.status === 'fail') continue;
    const to = new URL(a.value).pathname.replace(/\/$/, '');
    if (to !== url.pathname.replace(/\/$/, '')) { a.status = 'warn'; a.note = `This page is ${url.pathname}, but the canonical says ${to || '/'}. Google would show that page instead. ${a.note}`.trim(); }
  }
  for (const s of robots.sitemaps.slice(0, 5)) addresses.push({ where: 'robots.txt Sitemap', value: s, ...judgeAddress(s, null) });
  // One line for each kind of mistake in the sitemap, not one for each page.
  const inSitemap = new Map<string, SL.BotAddress & { count: number }>();
  for (const loc of listed ?? []) {
    const verdict = judgeAddress(loc, site);
    if (verdict.status === 'pass') continue;
    const same = inSitemap.get(verdict.note);
    if (same) same.count++; else inSitemap.set(verdict.note, { where: 'sitemap.xml', value: loc, ...verdict, count: 1 });
  }
  for (const { count, ...a } of inSitemap.values()) addresses.push({ ...a, where: count > 1 ? `sitemap.xml (${count} addresses)` : a.where });

  // ---------- the page as each bot gets it ----------
  const bots = (await pool(BOTS, 4, async (bot): Promise<SL.BotView> => {
    const res = await get(page.finalUrl, bot);
    const $ = loadHtml(res.body);
    const { allowed, rule, line } = robots.verdict(bot.tokens, path);
    return {
      name: bot.name, kind: bot.kind, allowed, rule, line, status: res.status || res.chain.at(-1)?.status || 0,
      noindex: hasNoindex(bot.tokens, $, res.headers['x-robots-tag']),
      title: clean($('meta[property="og:title"]').first().attr('content')) || clean($('title').first().text()),
    };
  })).filter((b) => b !== undefined);

  // ---------- the page as it will look once published ----------
  const publicOrigin = site ?? UNKNOWN_SITE;
  const published = loadHtml(page.html.replaceAll(url.origin, publicOrigin).replace(LOCAL_ORIGIN, publicOrigin));
  const preview = readPreview(published, publicOrigin + path);
  const meta = (p: string) => clean(page.$(`meta[property="${p}"]`).first().attr('content'));
  const rawPicture = meta('og:image') || clean(page.$('meta[name="twitter:image"]').first().attr('content'));
  const picture = rawPicture ? await loadPicture(rawPicture, url) : null;

  const checks: SL.Check[] = [];
  const body = loadHtml(page.html);
  body('script, style, noscript, template').remove();
  const words = clean(body('body').text()).split(' ').filter(Boolean).length;
  const scripts = page.$('script[src], script[type="module"]').length;
  checks.push(words < 15 && scripts
    ? check('local.html', 'Bots can read the page without JavaScript', 'fail', `The HTML your server sends has ${words} word(s) and ${scripts} script(s). Link previews and most AI bots do not run JavaScript, so they see an empty page.`, { weight: 2, fix: 'Render the page on the server or at build time. In a single-page app, at least put the title, description and Open Graph tags in index.html.' })
    : check('local.html', 'Bots can read the page without JavaScript', 'pass', `${words} words are in the HTML your server sends.`, { weight: 2 }));

  const title = clean(page.$('head > title').first().text());
  const description = clean(page.$('meta[name="description" i]').first().attr('content'));
  checks.push(title
    ? check('local.title', 'Page title', title.length > 65 ? 'info' : 'pass', `"${title}" (${title.length} characters).`, title.length > 65 ? { fix: 'Google cuts off titles after about 60 characters.' } : {})
    : check('local.title', 'Page title', 'fail', 'The page has no <title>.', { weight: 2, fix: 'Add a <title> that names the page, under 60 characters.' }));
  checks.push(description
    ? check('local.description', 'Meta description', description.length > 170 ? 'info' : 'pass', `${description.length} characters.`, description.length > 170 ? { fix: 'Google cuts off descriptions after about 160 characters.' } : {})
    : check('local.description', 'Meta description', 'warn', 'The page has no meta description.', { fix: 'Add <meta name="description"> with one or two sentences.' }));

  const wrong = addresses.filter((a) => a.status !== 'pass');
  if (!onPage.some((a) => a.where === 'canonical')) checks.push(check('local.canonical', 'Canonical link', 'warn', 'The page has no canonical link.', { fix: `Add <link rel="canonical" href="${publicOrigin}${url.pathname}">.` }));
  if (wrong.length) {
    checks.push(check('local.addresses', 'Addresses bots read', wrong.some((a) => a.status === 'fail') ? 'fail' : 'warn', `${wrong.length} of ${addresses.length} need your attention.`, { weight: 3, items: wrong.map((a) => `${a.where}: ${a.value || '(empty)'}. ${a.note}`), fix: SITE_FIX }));
  } else if (addresses.length) checks.push(check('local.addresses', 'Addresses bots read', 'pass', `${addresses.length} checked.`, { weight: 3 }));

  // ---------- robots.txt ----------
  if (robotsIsPage) checks.push(check('local.robots', 'robots.txt', 'fail', '/robots.txt answers with a web page, not with rules.', { fix: 'Your dev server sends your app’s page for files it does not have. Add a real robots.txt to the folder your framework serves files from (often public or static).' }));
  else if (robotsFile.status >= 500 || !robotsFile.chain.length) checks.push(check('local.robots', 'robots.txt', 'fail', `/robots.txt answers ${robotsFile.status ? `HTTP ${robotsFile.status}` : 'nothing'}. Google stops reading a site when this happens.`, { weight: 3, fix: 'Fix the error, or remove the route so that it answers 404.' }));
  else if (robotsText === null) checks.push(check('local.robots', 'robots.txt', 'warn', 'There is no robots.txt, so every bot may read every page.', { fix: `Add robots.txt with "User-agent: *", "Allow: /" and "Sitemap: ${publicOrigin}/sitemap.xml".` }));
  else {
    const mistakes = robotsMistakes(robotsText);
    checks.push(mistakes.length
      ? check('local.robots', 'robots.txt', 'warn', `${mistakes.length} line(s) do not work.`, { items: mistakes, fix: 'Correct these lines. Bots skip a line they do not understand.' })
      : check('local.robots', 'robots.txt', 'pass', 'Every line is understood.'));
    if (!robots.sitemaps.length) checks.push(check('local.robots-sitemap', 'Sitemap in robots.txt', 'info', 'robots.txt does not name your sitemap.', { weight: 0.5, fix: `Add "Sitemap: ${publicOrigin}/sitemap.xml".` }));
  }
  const shut = bots.filter((b) => !b.allowed);
  const shutOf = (kind: SL.BotView['kind']) => shut.filter((b) => b.kind === kind);
  const why = (list: SL.BotView[]) => [...new Set(list.map((b) => `Line ${b.line}: ${b.rule}`))];
  const block = (kind: SL.BotView['kind'], name: string, status: SL.Status, detail: string, fix: string, weight: number) => {
    const list = shutOf(kind);
    checks.push(list.length ? check(`local.robots-${kind}`, name, status, `${names(list)}: ${detail}`, { weight, items: why(list), fix }) : check(`local.robots-${kind}`, name, 'pass', `${names(bots.filter((b) => b.kind === kind))}.`, { weight }));
  };
  block('search', 'Search engines may read this page', 'fail', 'robots.txt blocks this page.', 'Remove the Disallow line, unless this page must stay out of search.', 3);
  block('share', 'Link previews may read this page', 'warn', 'robots.txt blocks this page, so links may show without a picture.', 'Allow these bots in robots.txt.', 2);
  block('ai', 'AI assistants may read this page', 'info', 'robots.txt blocks this page. That is fine if you meant it.', 'Allow these bots if you want to be found in AI answers.', 1);

  const hidden = bots.filter((b) => b.kind === 'search' && b.noindex);
  checks.push(hidden.length
    ? check('local.noindex', 'Search engines may list this page', 'fail', `The page says noindex to ${names(hidden)}.`, { weight: 3, fix: 'Remove noindex from the robots meta tag or the X-Robots-Tag header before you deploy, unless this page must stay out of search.' })
    : check('local.noindex', 'Search engines may list this page', 'pass', 'No noindex found.', { weight: 3 }));
  const refused = bots.filter((b) => b.status !== 200);
  if (refused.length) checks.push(check('local.bots', 'Every bot gets the page', 'fail', 'You get the page, but some bots do not.', { weight: 2, items: refused.map((b) => `${b.name}: ${b.status ? `HTTP ${b.status}` : 'no answer'}`), fix: 'Look for a firewall, middleware or login that turns bots away by their name.' }));
  else checks.push(check('local.bots', 'Every bot gets the page', 'pass', `${bots.length} bots got HTTP 200.`, { weight: 2 }));

  // ---------- sitemap ----------
  if (!listed) checks.push(check('local.sitemap', 'Sitemap', 'warn', 'There is no sitemap.xml.', { fix: 'Add a sitemap.xml with every page you want in search. Most frameworks have a plugin for it.' }));
  else {
    const first = listed.slice(0, 10);
    const answers = await pool(first, 3, async (loc) => { const r = await get(here(loc), BOTS[0], false); return r.status || r.chain.at(-1)?.status || 0; });
    const dead = first.map((loc, i) => ({ loc, status: answers[i] ?? 0 })).filter((x) => x.status !== 200);
    const blocked = listed.filter((loc) => { try { const u = new URL(loc, url.origin); return !robots.verdict(BOTS[0].tokens, u.pathname + u.search).allowed; } catch { return false; } });
    const items = [...dead.map((d) => `${d.loc}: ${d.status ? `HTTP ${d.status}` : 'no answer'}`), ...blocked.slice(0, 10).map((loc) => `${loc}: blocked by robots.txt`)];
    checks.push(!listed.length
      ? check('local.sitemap', 'Sitemap', 'warn', 'The sitemap lists no pages.', { fix: 'Add every page you want in search.' })
      : items.length
        ? check('local.sitemap', 'Sitemap', 'warn', `${listed.length} address(es) listed, the first ${first.length} opened. Some do not work for Google.`, { items, fix: 'List only pages that answer 200 and that robots.txt allows.' })
        : check('local.sitemap', 'Sitemap', 'pass', `${listed.length} address(es) listed, the first ${first.length} opened and work.`));
  }

  // ---------- link preview ----------
  checks.push(...socialChecks(published, publicOrigin + path));
  if (picture) checks.push(pictureCheck(picture.address, picture.file, { width: Number(meta('og:image:width')), height: Number(meta('og:image:height')) }));
  const size = picture && imageSize(picture.file.data);

  return {
    ...preview,
    // Shown from memory: a page in the app may not open http:// pictures.
    image: (picture && toDataUrl(picture.file)) || '',
    url: page.finalUrl, site, robots: robotsText?.slice(0, 20_000) ?? null, bots, addresses, checks, score: shareScore(checks),
    picture: picture && toDataUrl(picture.file) ? { address: picture.address, from: picture.from, width: size?.width ?? 0, height: size?.height ?? 0, bytes: picture.file.data.length } : null,
    snippet: suggestTags(preview), stack: detectStack(page),
  };
}

/** Where dev servers usually listen: Next, Rails, Vite, Angular, Astro, Hugo, Jekyll, Flask, Live Server, Django, Laravel, Spring, Go and others. */
const DEV_PORTS = [3000, 3001, 3002, 4000, 4173, 4200, 4321, 5000, 5001, 5173, 5174, 5500, 6006, 8000, 8001, 8080, 8081, 8088, 8787, 8888, 9000, 1234, 1313, 2368, 80];

/** Sites that are running on this computer right now. */
export async function findLocalServers(ports: number[] = DEV_PORTS): Promise<SL.LocalServer[]> {
  const found = await pool(ports, ports.length, async (port): Promise<SL.LocalServer | null> => {
    const url = port === 80 ? 'http://localhost/' : `http://localhost:${port}/`;
    const res = await fetchUrl(url, { timeout: 4000, maxRedirects: 0, maxBytes: 512 * 1024 });
    if (!res.status && !res.chain.length) return null;
    if (res.status === 200 && !/html/i.test(res.headers['content-type'] ?? '')) return null;
    return { url, title: clean(loadHtml(res.body)('title').first().text()).slice(0, 80) };
  });
  return found.filter((s) => s != null);
}
