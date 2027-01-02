/**
 * Copies the Sightline UI (shared with the desktop app) into public/app so the website can serve it
 * at /app, swapping the desktop bridge for the web bridge. Run after compiling renderer/ (see package.json).
 */
import { promises as fs } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(here, '..', '..');
const renderer = path.join(root, 'renderer');
const out = path.join(here, '..', 'public', 'app');
// Same default as lib/content.ts, so the /app page's canonical URL matches the rest of the site.
const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || 'https://sightaud.com').replace(/\/$/, '');
const appMeta = [
  '<title>Free website audit online · Sightline</title>',
  '<meta name="description" content="Run a free website audit in your browser: SEO, speed, broken links, security and Cloudflare, each with a plain-language fix.">',
  '<meta property="og:title" content="Free website audit online · Sightline">',
  '<meta property="og:description" content="Run a free website audit in your browser: SEO, speed, broken links, security and Cloudflare, each with a plain-language fix.">',
  '<meta property="og:image" content="/assets/og.png">',
  '<meta property="og:image:alt" content="A Sightline audit report with an overall score of 81, next to the words: Every detail. Audited.">',
  `<link rel="canonical" href="${siteUrl}/app">`,
  '<link rel="manifest" href="/manifest.webmanifest">',
  '<link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png">',
  '<meta name="mobile-web-app-capable" content="yes">',
  '<meta name="apple-mobile-web-app-title" content="Sightline">',
  '<meta name="apple-mobile-web-app-status-bar-style" content="black">',
  '<meta name="theme-color" content="#000000">',
  `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@type': 'WebApplication', name: 'Sightline web app', url: `${siteUrl}/app`, applicationCategory: 'DeveloperApplication', operatingSystem: 'Any', browserRequirements: 'Requires a modern web browser', offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' }, description: 'Run a free website audit in your browser: SEO, speed, broken links, security and Cloudflare, each with a plain-language fix.', isPartOf: { '@type': 'WebSite', name: 'Sightline', url: siteUrl } })}</script>`,
].join('\n  ');

await fs.rm(out, { recursive: true, force: true });
await fs.mkdir(path.join(out, 'dist'), { recursive: true });

// Google Analytics 4 for the web app only (the desktop app has no analytics). The page keeps a strict
// CSP, so the tag is an external same-origin file and only Google Analytics' own hosts are allowed.
const GA4_ID = 'G-ZYH5HM0HG6';
const GA_HOSTS = 'https://www.googletagmanager.com https://*.google-analytics.com https://*.analytics.google.com';
const CONSENT_REGIONS = ['AT', 'BE', 'BG', 'HR', 'CY', 'CZ', 'DK', 'EE', 'FI', 'FR', 'DE', 'GR', 'HU', 'IE', 'IT', 'LV', 'LT', 'LU', 'MT', 'NL', 'PL', 'PT', 'RO', 'SK', 'SI', 'ES', 'SE', 'IS', 'LI', 'NO', 'GB', 'CH'];
const analytics = `// Google Consent Mode defaults (denied in the EEA, UK and Switzerland until consent), then GA4.
window.dataLayer = window.dataLayer || [];
function gtag() { dataLayer.push(arguments); }
gtag('consent', 'default', { ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied', analytics_storage: 'denied', wait_for_update: 500, region: ${JSON.stringify(CONSENT_REGIONS)} });
// Browsers that send Global Privacy Control have opted out of ad use (US state laws).
const slAds = navigator.globalPrivacyControl ? 'denied' : 'granted';
gtag('consent', 'default', { ad_storage: slAds, ad_user_data: slAds, ad_personalization: slAds, analytics_storage: 'granted' });
gtag('js', new Date());
gtag('config', '${GA4_ID}');
`;

const html = (await fs.readFile(path.join(renderer, 'index.html'), 'utf8'))
  .replace('<head>', `<head>\n  <base href="/app/">\n  <script src="analytics.js"></script>\n  <script async src="https://www.googletagmanager.com/gtag/js?id=${GA4_ID}"></script>`)
  .replace('<title>Sightline</title>', appMeta)
  .replace("script-src 'self'", `script-src 'self' https://www.googletagmanager.com`)
  .replace("connect-src 'none'", `connect-src 'self' ${GA_HOSTS}`)
  .replace("img-src 'self' data:", `img-src 'self' data: blob: ${GA_HOSTS}`)
  .replace('<main id="view" tabindex="-1"></main>', '<main id="view" tabindex="-1"><noscript><h1>Free website audit</h1><p>Check SEO, speed, broken links, security and Cloudflare for any public website. Turn on JavaScript to run an audit, or <a href="/">read how Sightline works</a>.</p></noscript></main>')
  .replace('<body>', '<body class="platform-web">')
  // Plain links so search engines can follow them; the app moves them into its sidebar (renderer/src/menu.ts).
  // Links with data-go open the same tool inside the app.
  .replace('</nav>', `  <a class="nav-tools" data-icon="image" data-go="og" href="/tools/og-checker">Open Graph checker</a>
      <a class="nav-tools" data-icon="sitemap" data-go="sitemap" href="/tools/sitemap-generator">Sitemap generator</a>
      <a class="nav-tools" data-icon="chart" href="/tools/search-lab">Impression check</a>
      <a class="nav-tools" data-icon="news" href="/tools/ranking-intelligence">Ranking Intelligence</a>
      <a class="nav-tools" data-icon="search" href="https://search-lab.sightaud.com/google-indexing">Google indexing</a>
      <a class="nav-tools" data-icon="mail" href="/weekly-report">Weekly report</a>
      <a class="nav-tools" data-icon="package" href="/package">Package</a>
    </nav>`)
  .replace('<script type="module" src="dist/app.js"></script>',
    '<script type="module" src="dist/web-bridge.js"></script>\n  <script type="module" src="dist/app.js"></script>');
if (!html.includes('class="platform-web"') || !html.includes('class="nav-tools"')) throw new Error('renderer/index.html changed: could not inject the menu links');
if (!html.includes('web-bridge.js')) throw new Error('renderer/index.html changed: could not inject the web bridge');
if (!html.includes('rel="canonical"')) throw new Error('renderer/index.html changed: could not inject the /app title and canonical');
if (!html.includes(`connect-src 'self' ${GA_HOSTS}`) || !html.includes("script-src 'self' https://www.googletagmanager.com")) throw new Error('renderer/index.html changed: could not allow Google Analytics in the CSP');
await fs.writeFile(path.join(out, 'index.html'), html);
await fs.writeFile(path.join(out, 'analytics.js'), analytics);
// The web app's What's new tab reads the changelog shipped next to it.
await fs.copyFile(path.join(root, 'CHANGELOG.md'), path.join(out, 'changelog.md'));

for (const f of ['styles.css', 'layouts.css']) await fs.copyFile(path.join(renderer, f), path.join(out, f));
for (const f of await fs.readdir(path.join(renderer, 'dist'))) {
  if (f.endsWith('.js') && f !== 'site.js') await fs.copyFile(path.join(renderer, 'dist', f), path.join(out, 'dist', f));
}
// The picture maker loads these only when it is opened.
await fs.cp(path.join(renderer, 'dist', 'og'), path.join(out, 'dist', 'og'), { recursive: true, filter: (f) => !f.endsWith('.d.ts') });
await fs.cp(path.join(renderer, 'assets'), path.join(out, 'assets'), { recursive: true });
await fs.copyFile(path.join(root, 'llms.txt'), path.join(here, '..', 'public', 'llms.txt'));

console.log('Prepared public/app from renderer/');
