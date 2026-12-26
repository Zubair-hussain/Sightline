import type { CheerioAPI } from 'cheerio';
import { loadPage } from './page';
import { copyOf } from './html';
import { crawl, discoverSite, type CrawledPage } from './site';
import { generateSitemap, sitemapLoc, type GeneratedSitemap } from './sitemap-gen';
import { normalizeInputUrl } from './util';

/**
 * Free sitemap tool: give it a domain, it reads the site, works out what it is built with, and returns the
 * URL structure, a ready sitemap.xml and setup steps with an AI prompt that fit that platform and how the site behaves.
 */

export type PlatformKind = 'cms' | 'store' | 'builder' | 'framework' | 'static' | 'unknown';
export interface Platform { id: string; name: string; kind: PlatformKind; evidence: string[] }
export interface Behaviour { id: string; status: 'pass' | 'warn' | 'fail' | 'info'; text: string }
export interface TreeNode { path: string; count: number; children: TreeNode[] }
export interface SetupGuide { title: string; steps: string[]; code?: { lang: string; text: string } }

export interface SitemapSiteResult {
  origin: string;
  platform: Platform;
  behaviours: Behaviour[];
  existing: { found: boolean; url?: string; count?: number };
  discovered: number;
  tree: TreeNode[];
  sitemap: GeneratedSitemap & { xml: string };
  setup: SetupGuide;
  prompt: string;
}

interface Signals { html: string; $: CheerioAPI; headers: Record<string, string> }

interface Def {
  id: string; name: string; kind: PlatformKind;
  detect: (s: Signals) => string[];
  setup: (origin: string) => SetupGuide;
}

const gen = ($: CheerioAPI) => ($('meta[name="generator" i]').attr('content') || '').trim();
const has = (s: Signals, re: RegExp) => re.test(s.html);

/** Hostnames the page loads scripts, styles, images and links from. Compared exactly, never by substring. */
function hosts(s: Signals): Set<string> {
  const out = new Set<string>();
  s.$('script[src],link[href],img[src],source[src],iframe[src]').each((_, el) => {
    const v = s.$(el).attr('src') || s.$(el).attr('href') || '';
    try { out.add(new URL(v, 'https://page.invalid/').hostname.toLowerCase()); } catch { /* not a URL */ }
  });
  return out;
}
/** True when any loaded host is exactly one of the given names or a subdomain of it. */
const loadsFrom = (s: Signals, ...names: string[]) => [...hosts(s)].some((h) => names.some((n) => h === n || h.endsWith('.' + n)));

/** Order matters: more specific platforms come before the generic frameworks that many of them are built on. */
export const PLATFORMS: Def[] = [
  {
    id: 'wordpress', name: 'WordPress', kind: 'cms',
    detect: (s) => [/^WordPress/i.test(gen(s.$)) && `generator: ${gen(s.$)}`, has(s, /\/wp-content\//) && 'loads files from /wp-content/', has(s, /\/wp-json\//) && 'exposes the /wp-json/ API', /wp-json/.test(s.headers.link || '') && 'Link header points to wp-json'].filter(Boolean) as string[],
    setup: (o) => ({
      title: 'WordPress',
      steps: [
        'WordPress 5.5 and later publishes a sitemap by itself at /wp-sitemap.xml. Open it to confirm.',
        'If you use Yoast SEO or Rank Math, they replace it with /sitemap_index.xml. Turn on their XML sitemap in the plugin settings.',
        'In Settings, Reading, make sure "Discourage search engines from indexing this site" is off.',
        `Add this line to robots.txt (Yoast and Rank Math do it for you): Sitemap: ${o}/sitemap_index.xml`,
        'Submit the address in Google Search Console and Bing Webmaster Tools.',
      ],
    }),
  },
  {
    id: 'shopify', name: 'Shopify', kind: 'store',
    detect: (s) => [loadsFrom(s, 'cdn.shopify.com') && 'loads assets from cdn.shopify.com', has(s, /Shopify\.theme|Shopify\.shop/) && 'Shopify JavaScript object present', !!s.headers['x-shopid'] && 'x-shopid header'].filter(Boolean) as string[],
    setup: (o) => ({
      title: 'Shopify',
      steps: [
        `Shopify builds ${o}/sitemap.xml for you and keeps it current. You cannot edit it.`,
        'It lists products, collections, pages and blog posts. Hide a page from it by setting the page to "hidden" in search engine listing settings.',
        'Submit /sitemap.xml in Google Search Console.',
        'To change robots.txt, edit the robots.txt.liquid template in your theme.',
      ],
    }),
  },
  {
    id: 'wix', name: 'Wix', kind: 'builder',
    detect: (s) => [loadsFrom(s, 'wixstatic.com') && 'loads assets from wixstatic.com', !!s.headers['x-wix-request-id'] && 'x-wix-request-id header'].filter(Boolean) as string[],
    setup: (o) => ({ title: 'Wix', steps: [`Wix creates ${o}/sitemap.xml automatically.`, 'To exclude a page, open it, choose SEO Basics and switch off "Show this page in search results".', 'Connect Google Search Console in Marketing & SEO, then SEO Tools, and submit the sitemap.'] }),
  },
  {
    id: 'squarespace', name: 'Squarespace', kind: 'builder',
    detect: (s) => [loadsFrom(s, 'static1.squarespace.com', 'squarespace-cdn.com') && 'loads assets from Squarespace', /squarespace/i.test(gen(s.$)) && 'generator: Squarespace'].filter(Boolean) as string[],
    setup: (o) => ({ title: 'Squarespace', steps: [`Squarespace publishes ${o}/sitemap.xml automatically.`, 'Open a page, then its SEO tab, and switch off "Hide page from search results" if it is missing from the sitemap.', 'Submit the sitemap in Google Search Console.'] }),
  },
  {
    id: 'webflow', name: 'Webflow', kind: 'builder',
    detect: (s) => [!!$attr(s.$, 'html', 'data-wf-site') && 'data-wf-site attribute', loadsFrom(s, 'assets-global.website-files.com', 'cdn.prod.website-files.com') && 'loads assets from website-files.com', /webflow/i.test(gen(s.$)) && 'generator: Webflow'].filter(Boolean) as string[],
    setup: (o) => ({ title: 'Webflow', steps: ['Open Site settings, then SEO, then Indexing, and turn on "Auto-generate sitemap".', `Publish the site. Your sitemap is then at ${o}/sitemap.xml.`, 'Exclude a page by turning on "Exclude this page from the sitemap" in its settings.'] }),
  },
  {
    id: 'ghost', name: 'Ghost', kind: 'cms',
    detect: (s) => [/^Ghost/i.test(gen(s.$)) && `generator: ${gen(s.$)}`].filter(Boolean) as string[],
    setup: (o) => ({ title: 'Ghost', steps: [`Ghost generates ${o}/sitemap.xml automatically from posts, pages, tags and authors.`, 'Submit it in Google Search Console.'] }),
  },
  {
    id: 'drupal', name: 'Drupal', kind: 'cms',
    detect: (s) => [/^Drupal/i.test(gen(s.$)) && `generator: ${gen(s.$)}`, /drupal/i.test(s.headers['x-generator'] || '') && 'x-generator: Drupal'].filter(Boolean) as string[],
    setup: (o) => ({ title: 'Drupal', steps: ['Install the Simple XML Sitemap module and enable it.', 'In Configuration, Search and metadata, Simple XML Sitemap, choose which content types to include.', `Generate it, then check ${o}/sitemap.xml and submit it to Google Search Console.`] }),
  },
  {
    id: 'joomla', name: 'Joomla', kind: 'cms',
    detect: (s) => [/^Joomla/i.test(gen(s.$)) && `generator: ${gen(s.$)}`].filter(Boolean) as string[],
    setup: (o) => ({ title: 'Joomla', steps: ['Install the OSMap extension and create a sitemap from your menus.', `Publish it and use the link it gives you (usually ${o}/index.php?option=com_osmap&view=xml).`, 'Add that address to robots.txt and Search Console.'] }),
  },
  {
    id: 'magento', name: 'Magento / Adobe Commerce', kind: 'store',
    detect: (s) => [has(s, /\/static\/version\d+\/frontend\//) && 'Magento static path', has(s, /Mage\.Cookies|mage\/cookies/) && 'Magento cookie script'].filter(Boolean) as string[],
    setup: (o) => ({ title: 'Magento', steps: ['Go to Marketing, SEO & Search, Site Map and add a sitemap named sitemap.xml in the /pub/ path.', 'In Stores, Configuration, Catalog, XML Sitemap, choose which items to include.', `Set a cron job to refresh it, then submit ${o}/sitemap.xml.`] }),
  },
  {
    id: 'nextjs', name: 'Next.js', kind: 'framework',
    detect: (s) => [has(s, /__NEXT_DATA__|\/_next\/static\//) && 'loads /_next/static/ files', /next\.js/i.test(s.headers['x-powered-by'] || '') && 'x-powered-by: Next.js'].filter(Boolean) as string[],
    setup: (o) => ({
      title: 'Next.js (App Router)',
      steps: ['Create app/sitemap.ts. Next.js serves it at /sitemap.xml and rebuilds it with your pages.', 'Return every public page. Fetch dynamic ones (posts, products) from your data source.', `Add Sitemap: ${o}/sitemap.xml to app/robots.ts, then submit it in Search Console.`],
      code: { lang: 'ts', text: `import type { MetadataRoute } from 'next';\n\nexport default async function sitemap(): Promise<MetadataRoute.Sitemap> {\n  const posts = await getPosts(); // your own data call\n  return [\n    { url: '${o}/', lastModified: new Date() },\n    ...posts.map((p) => ({ url: \`${o}/blog/\${p.slug}\`, lastModified: p.updatedAt })),\n  ];\n}` },
    }),
  },
  {
    id: 'nuxt', name: 'Nuxt', kind: 'framework',
    detect: (s) => [has(s, /window\.__NUXT__|\/_nuxt\//) && 'loads /_nuxt/ files'].filter(Boolean) as string[],
    setup: (o) => ({ title: 'Nuxt', steps: ['Install the @nuxtjs/sitemap module: npx nuxi module add sitemap.', `Set your site URL in nuxt.config.ts (site: { url: '${o}' }).`, 'Dynamic routes need a sources entry that returns their URLs. Then submit /sitemap.xml.'] }),
  },
  {
    id: 'gatsby', name: 'Gatsby', kind: 'framework',
    detect: (s) => [has(s, /___gatsby|gatsby-/) && 'Gatsby root element'].filter(Boolean) as string[],
    setup: (o) => ({ title: 'Gatsby', steps: ['Install gatsby-plugin-sitemap.', `Set siteMetadata.siteUrl to ${o} in gatsby-config.js and add the plugin.`, 'Build the site. The plugin writes /sitemap-index.xml. Add it to robots.txt and Search Console.'] }),
  },
  {
    id: 'astro', name: 'Astro', kind: 'framework',
    detect: (s) => [/^Astro/i.test(gen(s.$)) && `generator: ${gen(s.$)}`, has(s, /<astro-island|astro-slot/) && 'Astro island elements'].filter(Boolean) as string[],
    setup: (o) => ({ title: 'Astro', steps: ['Run npx astro add sitemap.', `Set site: '${o}' in astro.config.mjs. The integration needs it.`, 'Build. It writes /sitemap-index.xml. Reference it in robots.txt and submit it.'] }),
  },
  {
    id: 'hugo-jekyll', name: 'Static site generator (Hugo, Jekyll or similar)', kind: 'static',
    detect: (s) => [/^(Hugo|Jekyll|Eleventy|Docusaurus|VuePress|MkDocs)/i.test(gen(s.$)) && `generator: ${gen(s.$)}`].filter(Boolean) as string[],
    setup: (o) => ({ title: 'Static site generator', steps: ['Hugo and Eleventy write sitemap.xml by default or with one template. Jekyll uses the jekyll-sitemap plugin.', `Set the base URL to ${o} in the site config so addresses are absolute.`, 'Rebuild and deploy, then submit the sitemap.'] }),
  },
  {
    id: 'angular', name: 'Angular', kind: 'framework',
    detect: (s) => [!!$attr(s.$, '[ng-version]', 'ng-version') && 'ng-version attribute', has(s, /<app-root/) && '<app-root> element'].filter(Boolean) as string[],
    setup: (o) => ({ title: 'Angular', steps: ['Angular does not write a sitemap. Generate one at build time from your route list, for example with a small Node script or the sitemap npm package.', 'Server-side rendering (ng add @angular/ssr) matters more than the sitemap: without it crawlers may see an empty page.', `Place sitemap.xml in the public assets folder so it deploys to ${o}/sitemap.xml.`] }),
  },
];

function $attr($: CheerioAPI, selector: string, attr: string): string { return $(selector).first().attr(attr) || ''; }

export function detectPlatform(s: Signals): Platform {
  for (const def of PLATFORMS) {
    const evidence = def.detect(s);
    if (evidence.length) return { id: def.id, name: def.name, kind: def.kind, evidence };
  }
  const root = s.$('#root, #app, #__next').first();
  if (root.length && !root.text().trim()) return { id: 'spa', name: 'Single-page app (React, Vue or similar)', kind: 'framework', evidence: ['an empty #root or #app container that scripts fill in'] };
  return { id: 'unknown', name: 'Custom or hand-built site', kind: 'unknown', evidence: ['no known platform signature found'] };
}

const GENERIC_SETUP = (o: string): SetupGuide => ({
  title: 'Any site',
  steps: [
    'Download the sitemap.xml generated here.',
    `Upload it to the root of your site so it opens at ${o}/sitemap.xml.`,
    `Add this line to ${o}/robots.txt: Sitemap: ${o}/sitemap.xml`,
    'Submit the address in Google Search Console (Sitemaps) and Bing Webmaster Tools.',
    'Run this tool again after you add or remove pages.',
  ],
});

export function setupFor(platform: Platform, origin: string): SetupGuide {
  const def = PLATFORMS.find((p) => p.id === platform.id);
  if (def) return def.setup(origin);
  if (platform.id === 'spa') {
    return { title: 'Single-page app', steps: ['A page that is empty until JavaScript runs gives crawlers little to read, so fix rendering first: use server-side rendering or prerender your routes.', ...GENERIC_SETUP(origin).steps.slice(0, 3), 'Generate sitemap.xml from your route list at build time so new pages are included.'] };
  }
  return GENERIC_SETUP(origin);
}

export function buildTree(urls: string[]): TreeNode[] {
  const root: TreeNode = { path: '/', count: 0, children: [] };
  for (const raw of urls) {
    let segs: string[];
    try { segs = new URL(raw).pathname.split('/').filter(Boolean); } catch { continue; }
    root.count++;
    let node = root;
    segs.slice(0, 3).forEach((seg, i) => {
      const path = '/' + segs.slice(0, i + 1).join('/');
      let child = node.children.find((c) => c.path === path);
      if (!child) { child = { path, count: 0, children: [] }; node.children.push(child); }
      child.count++;
      node = child;
    });
  }
  const sort = (n: TreeNode) => { n.children.sort((a, b) => b.count - a.count || a.path.localeCompare(b.path)); n.children.forEach(sort); };
  sort(root);
  return [root];
}

export function behavioursFor(s: Signals, info: { robotsHasSitemap: boolean; existing: boolean; existingCount: number; discovered: number; pages: Pick<CrawledPage, 'noindex' | 'status'>[]; httpsRedirect: boolean }): Behaviour[] {
  const out: Behaviour[] = [];
  const words = copyOf(s.$).find('script,style,noscript').remove().end().text().split(/\s+/).filter(Boolean).length;
  const scripts = s.$('script[src]').length;
  if (words < 40 && scripts > 0) out.push({ id: 'rendering', status: 'warn', text: `The home page has only ${words} words in the HTML but loads ${scripts} script(s), so content is probably drawn by JavaScript. Crawlers that do not run it will see an empty page. Use server-side rendering or prerendering.` });
  else out.push({ id: 'rendering', status: 'pass', text: 'Content is in the HTML the server sends, which crawlers can read without running JavaScript.' });
  out.push(info.existing
    ? { id: 'existing', status: 'info', text: `A sitemap already exists (${info.existingCount} URLs). The one below adds anything the crawl found that is missing from it.` }
    : { id: 'existing', status: 'warn', text: 'No sitemap.xml was found at the usual addresses.' });
  out.push(info.robotsHasSitemap
    ? { id: 'robots', status: 'pass', text: 'robots.txt points crawlers to a sitemap.' }
    : { id: 'robots', status: 'warn', text: 'robots.txt has no Sitemap line, so crawlers only find your sitemap if you submit it by hand.' });
  const noindex = info.pages.filter((p) => p.noindex).length;
  if (noindex) out.push({ id: 'noindex', status: 'info', text: `${noindex} page(s) are marked noindex and were left out of the sitemap on purpose.` });
  const broken = info.pages.filter((p) => p.status >= 400).length;
  if (broken) out.push({ id: 'broken', status: 'warn', text: `${broken} page(s) returned an error and were left out. Fix or redirect them.` });
  if (!info.httpsRedirect) out.push({ id: 'https', status: 'warn', text: 'The site did not end up on https. Use https addresses everywhere, including the sitemap.' });
  return out;
}

/** A prompt the owner can paste into an AI assistant, built from what was found rather than a generic template. */
export function buildPrompt(origin: string, platform: Platform, behaviours: Behaviour[], urlCount: number, setup: SetupGuide): string {
  const issues = behaviours.filter((b) => b.status === 'warn').map((b) => `- ${b.text}`);
  return [
    `I run a website at ${origin}. It looks like it is built with ${platform.name}${platform.evidence.length ? ` (${platform.evidence[0]})` : ''}.`,
    `A crawl found ${urlCount} indexable pages. I want a correct sitemap.xml that stays up to date, submitted to Google Search Console and Bing Webmaster Tools.`,
    issues.length ? `What the crawl found that matters:\n${issues.join('\n')}` : 'The crawl found no blocking problems.',
    `Give me the exact steps for ${setup.title}, with code or settings I can copy. List only canonical, indexable pages with 200 status, use absolute https addresses, set lastmod only when content changes, and add the Sitemap line to robots.txt. Ask me before changing anything I did not mention.`,
  ].join('\n\n');
}

export async function analyseSite(input: string, opts: { maxPages?: number; maxExisting?: number } = {}, log: (s: string) => void = () => undefined): Promise<SitemapSiteResult> {
  const url = normalizeInputUrl(input);
  log('Fetching the home page');
  const page = await loadPage(url);
  const origin = new URL(page.finalUrl).origin;
  log('Reading robots.txt and any existing sitemap');
  const site = await discoverSite(page.finalUrl, log);
  const crawled = await crawl(page, opts.maxPages ?? 25, log);

  // Merge the existing sitemap's URLs with what the crawl reached; existing ones are trusted for listing but not fetched.
  const known = new Set(crawled.map((p) => sitemapLoc(p.url)));
  const extra: Pick<CrawledPage, 'url' | 'status' | 'noindex'>[] = [];
  for (const u of site.sitemapUrls.slice(0, opts.maxExisting ?? 500)) {
    const loc = sitemapLoc(u);
    if (loc && !known.has(loc)) { known.add(loc); extra.push({ url: loc, status: 200, noindex: false }); }
  }
  const generated = generateSitemap(origin, [...crawled, ...extra]);

  const signals: Signals = { html: page.html, $: page.$, headers: page.headers };
  const platform = detectPlatform(signals);
  const behaviours = behavioursFor(signals, {
    robotsHasSitemap: !!site.robots?.sitemaps?.length,
    existing: site.sitemap.ok,
    existingCount: site.sitemapUrls.length,
    discovered: generated.urls.length,
    pages: crawled,
    httpsRedirect: page.finalUrl.startsWith('https://'),
  });
  const setup = setupFor(platform, origin);
  return {
    origin, platform, behaviours,
    existing: { found: site.sitemap.ok, url: site.sitemap.url, count: site.sitemapUrls.length },
    discovered: generated.urls.length,
    tree: buildTree(generated.urls),
    sitemap: generated,
    setup,
    prompt: buildPrompt(origin, platform, behaviours, generated.urls.length, setup),
  };
}
