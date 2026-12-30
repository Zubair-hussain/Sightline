import type { Metadata } from 'next';
import { SiteHeader, SiteFooter } from '@/components/SiteChrome';
import { PageHero } from '@/components/PageHero';
import { CopyCode } from '@/components/CopyCode';
import { INDEXING_URL, SITE_URL, REPO_URL } from '@/lib/content';

const TITLE = 'Free website audit CLI on npm: Sightline features';
const DESCRIPTION = 'Sightline on npm: a free SEO audit CLI and MCP server. Checks technical SEO, broken links, AI slop content, leaked keys and unused code. No sign-up.';
const PUBLISHED = '2026-12-21';
const UPDATED = '2026-12-25';
const OG_ALT = 'Sightline, the free website audit tool';

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: '/news' },
  keywords: ['website audit CLI', 'SEO audit npm package', 'technical SEO checker', 'free SEO audit tool', 'broken link checker', 'hreflang checker', 'AI slop content checker', 'secret scanner', 'unused code finder', 'MCP server', 'SEO in CI', 'Sightline'],
  authors: [{ name: 'Zubair Hussain', url: 'https://zubairhussain.xyz/' }],
  robots: { index: true, follow: true, googleBot: { index: true, follow: true, 'max-image-preview': 'large', 'max-snippet': -1 } },
  openGraph: { type: 'article', url: '/news', siteName: 'Sightline', title: TITLE, description: DESCRIPTION, publishedTime: PUBLISHED, authors: ['Zubair Hussain'], images: [{ url: '/assets/og.png', width: 1200, height: 630, alt: OG_ALT }] },
  twitter: { card: 'summary_large_image', title: TITLE, description: DESCRIPTION, images: [{ url: '/assets/og.png', alt: OG_ALT }] },
};
export const dynamic = 'force-static';

const PKG = '@zubair-hussain/sightline';

interface Feature { id: string; title: string; text: string; points: string[]; cmd?: string }

const FEATURES: Feature[] = [
  {
    id: 'audit', title: 'Full website audit',
    text: 'Six checks in one run. Use them all, or pick the ones you need with --modules.',
    points: ['SEO: title, description, headings, canonical, robots.txt, noindex, XML sitemap, JSON-LD and Open Graph tags', 'Hreflang: language codes, x-default and return tags on every language version', 'Broken links, with the status of each one', 'Website health: HTTPS, TLS, HSTS, CSP, cookies, compression, caching and accessibility basics', 'Cloudflare and DNS: proxy, caching, origin-IP exposure, DNSSEC, SPF and DMARC', 'Security: security headers, security.txt and subdomain takeover risks'],
    cmd: `npx ${PKG} https://your-site.com`,
  },
  {
    id: 'slop', title: 'AI slop content check',
    text: 'It does not guess who wrote a page. It flags the habits of low-effort, mass-produced content that search engines push down, and shows the phrases it found with a fix.',
    points: ['Stock phrases such as "unlock the power of", counted per 1,000 words', 'Flat sentence rhythm and repeated phrases', 'No numbers, names, dates or first-hand detail', 'Generic headings like "Introduction" and "Final thoughts"', 'No author, date or sources', 'Heavy ads and affiliate links'],
  },
  {
    id: 'reports', title: 'Reports and test cases',
    text: 'Results you can hand to a client or a developer.',
    points: ['A standalone HTML report styled like the audited site', 'Full results as JSON for your own tools', 'A launch-day test plan as CSV for Excel, Markdown, or a Playwright .spec.ts'],
    cmd: `npx ${PKG} https://your-site.com --html report.html --test-cases tests.csv`,
  },
  {
    id: 'ci', title: 'A quality gate for CI',
    text: 'Stop a release when the site gets worse.',
    points: ['--fail-under 80 exits with code 1 when the score drops below 80', '--quiet prints only the final score', 'Works in GitHub Actions, GitLab CI and any pipeline with Node.js 20'],
    cmd: `npx ${PKG} https://your-site.com --fail-under 80 --quiet`,
  },
  {
    id: 'secrets', title: 'Secret scanner',
    text: 'Find API keys and passwords before someone else does.',
    points: ['Scans a website, a folder, or a repository with its whole git history', 'Values are always masked in the output', 'Optional --verify asks each provider if a key still works, only for your own site or code'],
    cmd: `npx ${PKG} secrets ./my-project`,
  },
  {
    id: 'unused', title: 'Unused code finder',
    text: 'Clean up what old features and AI coding tools leave behind.',
    points: ['TypeScript, JavaScript, Rust, Java and CSS', 'Anything used even once is left alone', 'Writes a log file to work through, or JSON', 'Keep something on purpose with a sightline-ignore-unused comment'],
    cmd: `npx ${PKG} unused ./src --log unused.log`,
  },
  {
    id: 'mcp', title: 'MCP server for AI editors',
    text: 'Let Cursor, Claude Desktop or any MCP client run the audits while you work.',
    points: ['14 tools: full audit, SEO, links, hreflang, security, secrets, Cloudflare, test cases and more', 'The browser-based audits (performance, Lighthouse, iPhone, memory, coverage) run when the desktop app is installed'],
  },
];

/** Short, direct answers: they are shown on the page and repeated in FAQPage data, word for word. */
const FAQ: { q: string; a: string }[] = [
  { q: 'What is the Sightline npm package?', a: 'A free command line tool and MCP server that audits a website for technical SEO, broken links, hreflang, security and Cloudflare settings, and also finds leaked keys and unused code in a project.' },
  { q: 'How do I run a website audit from the command line?', a: `Install Node.js 20 or newer, then run npx ${PKG} https://your-site.com. Add --html report.html to save a report you can share.` },
  { q: 'Is Sightline free?', a: 'Yes. It is open source under the MIT licence, needs no account and runs on your own computer. Reports are not stored anywhere.' },
  { q: 'Does it detect AI-written content?', a: 'No. It flags the patterns of low-value, mass-produced pages, such as stock phrases, no first-hand detail and no author or sources, which search engines push down whoever wrote them.' },
  { q: 'Can I use it in CI?', a: 'Yes. Add --fail-under 80 and the command exits with code 1 when the score drops below 80, which fails the build.' },
  { q: 'What does it not do?', a: 'Performance, Lighthouse, iPhone, memory-leak and code coverage audits need a browser engine, so they run in the free desktop app instead.' },
];

const MCP = `{
  "mcpServers": {
    "sightline": {
      "command": "npx",
      "args": ["-y", "--package=${PKG}", "sightline-mcp"]
    }
  }
}`;

export default function NewsPage() {
  const url = `${SITE_URL}/news`;
  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebPage', '@id': `${url}#page`, url, name: TITLE, description: DESCRIPTION, inLanguage: 'en',
        datePublished: PUBLISHED, dateModified: UPDATED,
        primaryImageOfPage: { '@type': 'ImageObject', url: `${SITE_URL}/assets/og.png`, width: 1200, height: 630 },
        about: { '@id': `${url}#software` }, author: { '@id': `${SITE_URL}/#author` }, publisher: { '@id': `${SITE_URL}/#org` },
      },
      { '@type': 'Person', '@id': `${SITE_URL}/#author`, name: 'Zubair Hussain', url: 'https://zubairhussain.xyz/', sameAs: ['https://github.com/Zubair-hussain'] },
      { '@type': 'Organization', '@id': `${SITE_URL}/#org`, name: 'Sightline', url: SITE_URL, logo: `${SITE_URL}/assets/icon-180.png`, sameAs: [REPO_URL, `https://www.npmjs.com/package/${PKG}`] },
      {
        '@type': 'SoftwareApplication', '@id': `${url}#software`, name: 'Sightline', alternateName: PKG, url,
        applicationCategory: 'DeveloperApplication', operatingSystem: 'Windows, macOS, Linux', softwareVersion: '1.1.2',
        softwareRequirements: 'Node.js 20 or newer', programmingLanguage: 'TypeScript',
        downloadUrl: `https://www.npmjs.com/package/${PKG}`, codeRepository: REPO_URL, license: 'https://opensource.org/licenses/MIT',
        isAccessibleForFree: true, offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
        author: { '@id': `${SITE_URL}/#author` }, publisher: { '@id': `${SITE_URL}/#org` },
        screenshot: `${SITE_URL}/assets/install.gif`,
        featureList: FEATURES.map((f) => f.title),
        description: DESCRIPTION,
      },
      {
        '@type': 'FAQPage', '@id': `${url}#faq`,
        mainEntity: FAQ.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
      },
    ],
  };
  return (
    <>
      <SiteHeader />
      <main>
        <PageHero icon="news" eyebrow="News" title="Sightline is on npm: a free website audit CLI." lead="Every server-side audit, the secret scanner, the unused code finder and the MCP server for AI editors, free in one command."
          crumbs={[{ label: 'News', href: '/news' }]}
          meta={<>Published <time dateTime={PUBLISHED}>21 December 2026</time> by <a href="https://zubairhussain.xyz/">Zubair Hussain</a> · Version 1.1.2</>} />
        <section className="tile tile-parchment page-body">
          <div className="inner narrow">
            <div className="content-card news-start">
              <h2>What is the Sightline npm package?</h2>
              <p className="news-answer"><strong>Sightline is a free, open-source website audit tool you run from the command line.</strong> One command checks a site&rsquo;s <a href="/glossary#3-technical-seo">technical SEO</a>, broken links, hreflang, security headers and Cloudflare setup, and writes a report with a plain-English fix for each problem. The same package scans projects for leaked keys and unused code, and plugs into AI editors as an MCP server.</p>
              <div className="pk-gif news-gif">
                <img src="/assets/install.gif" width={720} height={360} alt="Terminal showing npm installing the Sightline package and running a website audit with a final score" loading="lazy" decoding="async" />
              </div>
              <h2>How to run your first SEO audit</h2>
              <ol className="news-steps">
                <li>Install <a href="https://nodejs.org/">Node.js</a> 20 or newer.</li>
                <li>Run <code>npx {PKG} https://your-site.com</code> in a terminal.</li>
                <li>Add <code>--html report.html</code> to save a report you can share.</li>
              </ol>
              <h3>Or install it once</h3>
              <CopyCode code={`npm install -g ${PKG}\nsightline https://your-site.com`} />
              <ul className="news-free">
                <li>Free and open source (MIT)</li><li>No sign-up</li><li>Runs on your computer</li><li>Reports are not stored</li>
              </ul>
            </div>

            <a className="content-card news-start news-next" href="/news/website-audit-tools-compared">
              <img src="/assets/news/audit-tools-compared-og.png" width={1200} height={630} alt="Cover of the comparison of website audit tools on 24 planted faults" loading="lazy" decoding="async" />
              <span><small>Tested 22 December 2026</small><strong>We planted 24 faults on a page. Which audit tool finds them?</strong>Lighthouse found 15 and Sightline found 17. See what each one missed.</span>
            </a>

            <section className="content-card news-start" id="google-indexing" aria-labelledby="gi-h">
              <p className="news-src"><time dateTime={UPDATED}>25 December 2026</time> · New in Search Lab</p>
              <h2 id="gi-h">Ask Google to index your website</h2>
              <p className="news-answer"><strong>Send your sitemap to Google from your own browser, with your own key.</strong> You see each request and Google&rsquo;s answer as it happens. The key is not uploaded or saved.</p>
              <ul>
                <li>Sitemaps work for any website you have verified in Search Console.</li>
                <li>Single pages use Google&rsquo;s Indexing API, which Google allows only for job postings and livestreams.</li>
                <li>Google decides whether to index a page. A request does not guarantee it.</li>
              </ul>
              <p>Search Lab&rsquo;s <a href="/tools/search-lab">ranking simulation</a> now also shows its work: which pages it read, how each search was ranked and who clicked.</p>
              <p><a className="btn btn-primary btn-small" href={INDEXING_URL}>Request Google indexing</a></p>
            </section>

            <h2 className="news-h">Everything the package can do</h2>
            <nav className="news-jump" aria-label="Features">
              {FEATURES.map((f) => <a key={f.id} href={`#${f.id}`}>{f.title}</a>)}
            </nav>

            <div className="news-grid">
              {FEATURES.map((f) => (
                <section className="content-card news-feature" id={f.id} key={f.id}>
                  <h2>{f.title}</h2>
                  <p className="news-lead">{f.text}</p>
                  <ul>{f.points.map((p) => <li key={p}>{p}</li>)}</ul>
                  {f.cmd && <CopyCode code={f.cmd} />}
                  {f.id === 'mcp' && <CopyCode code={MCP} label="MCP settings" />}
                </section>
              ))}
            </div>

            <section className="content-card news-start news-faq" aria-labelledby="faq-h">
              <h2 id="faq-h">Questions people ask</h2>
              {FAQ.map((f) => <div key={f.q}><h3>{f.q}</h3><p>{f.a}</p></div>)}
            </section>

            <div className="content-card news-start">
              <h2>Need more than the command line?</h2>
              <p>Performance, Lighthouse, iPhone, memory-leak and code coverage audits need a browser engine, so they run in the <a href="/#download">desktop app</a>. Prefer nothing to install? Use the <a href="/app">web app</a>. Full install steps are on the <a href="/package">package page</a>. For single checks, try the free <a href="/tools/og-checker">Open Graph checker</a>, the <a href="/tools/sitemap-generator">sitemap generator</a> or the <a href="/weekly-report">weekly audit email</a>, and learn the terms in the <a href="/glossary">SEO glossary</a>.</p>
              <p className="news-src">Source code on <a href={REPO_URL}>GitHub</a> · Package on <a href={`https://www.npmjs.com/package/${PKG}`}>npm</a></p>
            </div>
          </div>
        </section>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      </main>
      <SiteFooter base="" />
    </>
  );
}
