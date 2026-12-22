import type { Metadata } from 'next';
import { SiteHeader, SiteFooter } from '@/components/SiteChrome';
import { PageHero } from '@/components/PageHero';
import { CopyCode } from '@/components/CopyCode';
import { SITE_URL, REPO_URL } from '@/lib/content';
import bench from '@/public/data/audit-benchmark-2026-12.json';
import apps from '@/public/data/audit-benchmark-apps-2026-12.json';

const PATH = '/news/website-audit-tools-compared';
const TITLE = 'Website audit tools compared: a 24-fault test';
const HEADLINE = 'We planted 24 faults on a page. Which audit tool finds them?';
const DESCRIPTION = `Lighthouse found ${bench.lighthouse.found} of 24 planted faults, Sightline ${bench.sightline.found}, both together ${bench.either}. Plus how Screaming Frog, Ahrefs, Semrush and Search Console differ.`;
const PUBLISHED = '2026-12-23';
const OG = '/assets/news/audit-tools-compared-og.png';
const OG_ALT = `Test result: Lighthouse ${bench.lighthouse.found} of 24, Sightline ${bench.sightline.found} of 24, both together ${bench.either} of 24`;
const DATA = '/data/audit-benchmark-2026-12.json';
const SCRIPT = `${REPO_URL}/blob/main/benchmark/planted-faults.mts`;
const APPS_DATA = '/data/audit-benchmark-apps-2026-12.json';
const APPS_CODE = `${REPO_URL}/tree/main/benchmark/apps`;
const app = (id: string) => apps.apps.find((a) => a.id === id)!;

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: PATH },
  keywords: ['website audit tools compared', 'best free website audit tool', 'Lighthouse vs Screaming Frog', 'Ahrefs vs Semrush site audit', 'Google Search Console vs site audit', 'free SEO audit tool', 'technical SEO tools', 'Lighthouse alternative', 'Sightline'],
  authors: [{ name: 'Zubair Hussain', url: 'https://zubairhussain.xyz/' }],
  robots: { index: true, follow: true, googleBot: { index: true, follow: true, 'max-image-preview': 'large', 'max-snippet': -1 } },
  openGraph: { type: 'article', url: PATH, siteName: 'Sightline', title: HEADLINE, description: DESCRIPTION, publishedTime: PUBLISHED, authors: ['Zubair Hussain'], images: [{ url: OG, width: 1200, height: 630, alt: OG_ALT }] },
  twitter: { card: 'summary_large_image', title: HEADLINE, description: DESCRIPTION, images: [{ url: OG, alt: OG_ALT }] },
};
export const dynamic = 'force-static';

const GROUPS = ['Search', 'Links', 'Security', 'Speed', 'Accessibility'] as const;

/** SEO scores for one page of each site, both tools run on 22 December 2026. */
const SITES: [site: string, lighthouse: number, sightline: number][] = [
  ['web.dev', 92, 81], ['en.wikipedia.org', 85, 80], ['github.com', 92, 87], ['sightaud.com', 100, 100],
];

interface Tool { id: string; name: string; url: string; tested: boolean; free: string; paid: string; how: string; good: string; skip: string; sources: [label: string, href: string][] }

/** Prices and limits: each vendor's own pages, read on 22 December 2026. */
const TOOLS: Tool[] = [
  {
    id: 'lighthouse', name: 'Lighthouse and PageSpeed Insights', url: 'https://developer.chrome.com/docs/lighthouse/overview', tested: true,
    free: 'Free, open source', paid: 'None',
    how: 'Opens your page in Chrome on a simulated mid-range phone, watches it load, then inspects the finished page. PageSpeed Insights runs the same engine on Google’s servers and adds 28 days of real Chrome visitor data when a page has enough traffic.',
    good: 'Speed and accessibility. It was the only one of the two we ran that measured the frozen page and the jumping banner.',
    skip: 'It reads one page at a time. It did not open the links on ours, so the 404 went unreported.',
    sources: [['Lighthouse docs', 'https://developer.chrome.com/docs/lighthouse/overview'], ['PageSpeed Insights docs', 'https://developers.google.com/speed/docs/insights/v5/about']],
  },
  {
    id: 'sightline', name: 'Sightline (ours)', url: SITE_URL, tested: true,
    free: 'Free, open source', paid: 'None',
    how: 'The command line version requests the page the way a crawler does, follows its links, and reads headers, robots.txt, the sitemap, hreflang and DNS records. A separate command searches the scripts for leaked keys.',
    good: 'Broken links, redirects, structured data, share images, cookies and leaked keys.',
    skip: 'With no browser it cannot measure speed or colour contrast, and it sees very little of a page that JavaScript builds. The desktop app does open a browser, but we did not test it here.',
    sources: [['What it checks', '/news'], ['Source code', REPO_URL]],
  },
  {
    id: 'search-console', name: 'Google Search Console', url: 'https://search.google.com/search-console/about', tested: false,
    free: 'Free', paid: 'None',
    how: 'Shows Google’s own records for your site: which queries showed it, how many people clicked, which pages are indexed and why others are not. You have to prove you own the site first.',
    good: 'Finding out what Google did with your pages. No other tool here has those records.',
    skip: 'It will not scan a page on demand for most of the 24 faults, and it cannot look at a competitor.',
    sources: [['About Search Console', 'https://search.google.com/search-console/about'], ['Getting started', 'https://support.google.com/webmasters/answer/9128669']],
  },
  {
    id: 'screaming-frog', name: 'Screaming Frog SEO Spider', url: 'https://www.screamingfrog.co.uk/seo-spider/', tested: false,
    free: '500 URLs per crawl', paid: '£199 a year per user',
    how: 'A desktop program that crawls from your computer, link by link, and puts every URL in a table you can sort and filter. JavaScript rendering, saved crawls and API connections need the licence.',
    good: 'Large sites, migrations, and any question that starts with "show me every page that...".',
    skip: 'You get data and have to know what to look for. For a ten-page site that is a lot of columns.',
    sources: [['Product page', 'https://www.screamingfrog.co.uk/seo-spider/'], ['FAQ', 'https://www.screamingfrog.co.uk/seo-spider/faq/']],
  },
  {
    id: 'ahrefs', name: 'Ahrefs Site Audit', url: 'https://ahrefs.com/site-audit', tested: false,
    free: '5,000 crawl credits a month per site you verify', paid: 'Lite from $129 a month',
    how: 'A cloud crawler visits your site on a schedule and checks for more than 170 technical and on-page issues. It sits next to a large database of backlinks and keywords.',
    good: 'Watching a site over months, and seeing who links to you. The free account is generous for a site you own.',
    skip: 'If you only want to know what is broken, you do not need the keyword and backlink data you pay for on Lite.',
    sources: [['Pricing', 'https://ahrefs.com/pricing'], ['Free account', 'https://ahrefs.com/webmaster-tools'], ['Plan limits', 'https://help.ahrefs.com/en/articles/9419051-about-ahrefs-starter-plan']],
  },
  {
    id: 'semrush', name: 'Semrush Site Audit', url: 'https://www.semrush.com/kb/31-site-audit', tested: false,
    free: '100 pages a month', paid: 'SEO Toolkit Pro, $139.95 a month',
    how: 'Also a scheduled cloud crawler with a health score. It is one part of a marketing suite that covers keyword research, position tracking and competitor reports.',
    good: 'Teams that plan content, follow rankings and audit the site in one login.',
    skip: 'For a one-off health check, most of the suite will sit unused.',
    sources: [['Plans', 'https://www.semrush.com/kb/1547-seo-toolkit-pricing-and-plans'], ['Free account limits', 'https://www.semrush.com/blog/what-can-i-do-with-a-free-account-from-semrush/']],
  },
];

const PICKS: [need: string, pick: string][] = [
  ['One page feels slow', 'Lighthouse'],
  ['You are about to launch', 'Lighthouse and Sightline together'],
  ['You want builds to fail when the site gets worse', 'Sightline or Lighthouse, both run in CI'],
  ['Pages are missing from Google', 'Search Console'],
  ['You have thousands of URLs to sort through', 'Screaming Frog with a licence'],
  ['You need backlinks, keywords and competitors', 'Ahrefs or Semrush'],
];

const ENGINES: { name: string; text: string; href: string; label: string }[] = [
  { name: 'Google', text: 'Google’s AI answers use its normal ranking systems. Its guide asks for original, first-hand content, and says Search does not use llms.txt or special AI markup. FAQ rich results stopped appearing on 7 May 2026.', href: 'https://developers.google.com/search/docs/fundamentals/ai-optimization-guide', label: 'Google’s AI optimization guide' },
  { name: 'Bing and Copilot', text: 'Bing asks for clear headings, tables and evidence, plus accurate sitemap dates. It wants to hear about new, changed and deleted URLs through IndexNow, so that Copilot does not quote dead pages.', href: 'https://www.bing.com/webmasters/help/webmaster-guidelines-30fba23a', label: 'Bing webmaster guidelines' },
  { name: 'Brave', text: 'Brave runs its own index. Its crawler does not announce itself with a separate name, and it skips any page that Googlebot is not allowed to crawl. If robots.txt blocks Google, you lose Brave too.', href: 'https://brave.com/search/api/', label: 'Brave Search API FAQ' },
];

/** Shown on the page and repeated word for word in the FAQPage data. */
const FAQ: { q: string; a: string }[] = [
  { q: 'What is the best free website audit tool?', a: `No single one. In our test on 22 December 2026, Lighthouse reported ${bench.lighthouse.found} of 24 planted faults and Sightline reported ${bench.sightline.found}. Running both found all ${bench.either}. Add Google Search Console to see how Google treats your pages.` },
  { q: 'Is Lighthouse enough for an SEO audit?', a: 'Not by itself. Lighthouse checks one page and did not report the broken link, the redirect chain, the missing sitemap, the broken JSON-LD or the invalid hreflang code on our test page.' },
  { q: 'Do audit tools work on React and other JavaScript sites?', a: `Only if they run the JavaScript. On our React test app, Lighthouse reported ${app('react').lighthouse.found} of ${app('react').present} faults and Sightline’s command line reported ${app('react').sightline.found}, because it reads the HTML without running scripts. On the Next.js version, which sends finished HTML, Sightline reported ${app('nextjs').sightline.found} of ${app('nextjs').present}.` },
  { q: 'Can Sightline replace Ahrefs or Semrush?', a: 'Only for the site audit part. Sightline has no backlink index, keyword database or rank tracking. If you use those every week, keep them.' },
  { q: 'Why do audit tools give the same page different scores?', a: 'Each tool checks different things and weights them differently. A score is useful for comparing a site with itself over time. Comparing scores between two tools tells you very little.' },
];

const Mark = ({ hit, tool }: { hit: boolean; tool: string }) => (
  <td className={hit ? 'cmp-yes' : 'cmp-no'}><span aria-hidden="true">{hit ? '✓' : '–'}</span><span className="sr-only">{hit ? `${tool} reported it` : `${tool} missed it`}</span></td>
);

export default function ComparePage() {
  const url = `${SITE_URL}${PATH}`;
  const author = { '@id': `${SITE_URL}/#author` }, publisher = { '@id': `${SITE_URL}/#org` };
  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'TechArticle', '@id': `${url}#article`, url, mainEntityOfPage: url, headline: HEADLINE, name: TITLE, description: DESCRIPTION, inLanguage: 'en',
        datePublished: PUBLISHED, dateModified: PUBLISHED, isAccessibleForFree: true, proficiencyLevel: 'Beginner',
        image: { '@type': 'ImageObject', url: `${SITE_URL}${OG}`, width: 1200, height: 630 },
        author, publisher, isPartOf: { '@type': 'WebPage', '@id': `${SITE_URL}/news#page`, name: 'News', url: `${SITE_URL}/news` },
        mentions: { '@id': `${url}#tools` }, isBasedOn: [{ '@id': `${url}#data` }, { '@id': `${url}#apps-data` }],
      },
      { '@type': 'Person', '@id': `${SITE_URL}/#author`, name: 'Zubair Hussain', url: 'https://zubairhussain.xyz/', sameAs: ['https://github.com/Zubair-hussain'] },
      { '@type': 'Organization', '@id': `${SITE_URL}/#org`, name: 'Sightline', url: SITE_URL, logo: `${SITE_URL}/assets/icon-180.png`, sameAs: [REPO_URL, 'https://www.npmjs.com/package/@zubair-hussain/sightline'] },
      {
        '@type': 'Dataset', '@id': `${url}#data`, name: 'Planted-fault website audit benchmark, December 2026',
        description: `Which of 24 faults planted on one test page were reported by Lighthouse ${bench.lighthouse.version} and by Sightline ${bench.sightline.version}. The same result came back in ${bench.runs} runs.`,
        url: `${url}#results`, datePublished: PUBLISHED, license: 'https://opensource.org/licenses/MIT', isAccessibleForFree: true, creator: publisher,
        distribution: { '@type': 'DataDownload', encodingFormat: 'application/json', contentUrl: `${SITE_URL}${DATA}` },
      },
      {
        '@type': 'Dataset', '@id': `${url}#apps-data`, name: 'Planted-fault audit benchmark across seven web stacks, December 2026',
        description: `The same test page built with ${apps.apps.map((a) => a.name).join(', ')}, and which of its planted faults Lighthouse and Sightline reported on each.`,
        url: `${url}#frameworks`, datePublished: PUBLISHED, license: 'https://opensource.org/licenses/MIT', isAccessibleForFree: true, creator: publisher,
        distribution: { '@type': 'DataDownload', encodingFormat: 'application/json', contentUrl: `${SITE_URL}${APPS_DATA}` },
      },
      {
        '@type': 'ItemList', '@id': `${url}#tools`, name: 'Website audit tools compared', numberOfItems: TOOLS.length,
        itemListElement: TOOLS.map((t, i) => ({ '@type': 'ListItem', position: i + 1, name: t.name, url: `${url}#${t.id}` })),
      },
      { '@type': 'FAQPage', '@id': `${url}#faq`, mainEntity: FAQ.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) },
    ],
  };
  return (
    <>
      <SiteHeader />
      <main>
        <PageHero icon="news" eyebrow="Tested" title={HEADLINE} lead="A broken link, a leaked cloud key, a banner that shoves the page down. We hid 24 of them on purpose, then counted what got reported."
          crumbs={[{ label: 'News', href: '/news' }, { label: 'Website audit tools compared', href: PATH }]}
          meta={<>Tested on 22 December, published <time dateTime={PUBLISHED}>23 December 2026</time> by <a href="https://zubairhussain.xyz/">Zubair Hussain</a> · We make Sightline, one of the tools here</>} />
        <section className="tile tile-parchment page-body">
          <div className="inner narrow">
            <section className="content-card news-start" id="results" aria-labelledby="results-h">
              <h2 id="results-h">Which audit tool found the most faults?</h2>
              <p className="news-answer"><strong>Sightline reported {bench.sightline.found} of the 24 faults and Lighthouse reported {bench.lighthouse.found}. Together they reported all {bench.either}.</strong> They overlap on only {bench.faults.filter((f) => f.lighthouse && f.sightline).length}. We ran the test {bench.runs} times on 22 December 2026 and got the same answer each time.</p>
              <dl className="cmp-score">
                <div><dt>Lighthouse {bench.lighthouse.version}</dt><dd>{bench.lighthouse.found}<small>/24</small></dd></div>
                <div><dt>Sightline {bench.sightline.version}</dt><dd>{bench.sightline.found}<small>/24</small></dd></div>
                <div className="all"><dt>Both together</dt><dd>{bench.either}<small>/24</small></dd></div>
              </dl>
              <figure className="cmp-fig">
                <picture>
                  <source srcSet="/assets/news/planted-faults.png" media="(prefers-reduced-motion: reduce)" />
                  <img src="/assets/news/planted-faults.gif" width={1040} height={700} alt={`Animated scoreboard revealing 24 faults one by one. Lighthouse ends on ${bench.lighthouse.found}, Sightline on ${bench.sightline.found}.`} decoding="async" />
                </picture>
                <figcaption>Each row is one planted fault. The same results are in the table below.</figcaption>
              </figure>
              <p>Neither result is a surprise once you know how the tools work. Lighthouse starts a real browser, so it sees slow scripts and pale text. Sightline&rsquo;s command line never opens one. It follows links and reads files instead, which is where the 404 and the leaked key were.</p>
            </section>

            <section className="content-card news-start" id="faults" aria-labelledby="faults-h">
              <h2 id="faults-h">What each tool reported, fault by fault</h2>
              <div className="cmp-scroll" tabIndex={0} role="region" aria-labelledby="faults-h">
                <table className="cmp-table">
                  <thead><tr><th scope="col">Planted fault</th><th scope="col">Lighthouse</th><th scope="col">Sightline</th></tr></thead>
                  {GROUPS.map((g) => (
                    <tbody key={g}>
                      <tr className="cmp-group"><th scope="rowgroup" colSpan={3}>{g}</th></tr>
                      {bench.faults.filter((f) => f.group === g).map((f) => (
                        <tr key={f.id}><th scope="row">{f.fault}</th><Mark hit={Boolean(f.lighthouse)} tool="Lighthouse" /><Mark hit={Boolean(f.sightline)} tool="Sightline" /></tr>
                      ))}
                    </tbody>
                  ))}
                </table>
              </div>
              <h3>Where Sightline got it wrong</h3>
              <p>It missed seven faults. Speed and contrast need a browser, so those were expected. Two were not: it said nothing about the missing viewport tag or the typo in robots.txt, and it could have read both from the files it had already downloaded.</p>
              <p>We also found a bug. On github.com it counted 11 page titles. There is one, and the other ten are labels inside logo graphics.</p>
              <h3>How fair is this test?</h3>
              <p>We chose the faults and we make one of the tools, so treat the totals with care. A list with more speed problems would favour Lighthouse. The <a href={SCRIPT}>test page and the counting code</a> are public, and so are the <a href={DATA}>raw results</a>.</p>
            </section>

            <section className="content-card news-start" id="frameworks" aria-labelledby="frameworks-h">
              <h2 id="frameworks-h">Does it matter what your site is built with?</h2>
              <p><strong>Yes, if the browser builds the page.</strong> We built the same page as seven apps and audited each one {apps.runs} times. Go, Rust, PHP and Django gave identical results. On the React app, Sightline found {app('react').sightline.found} faults out of {app('react').present}.</p>
              <div className="cmp-scroll" tabIndex={0} role="region" aria-labelledby="frameworks-h">
                <table className="cmp-table cmp-apps">
                  <thead><tr><th scope="col">Built with</th><th scope="col">Faults present</th><th scope="col">Lighthouse</th><th scope="col">Sightline</th><th scope="col">Together</th></tr></thead>
                  <tbody>{apps.apps.map((a) => <tr key={a.id}><th scope="row">{a.name} <small>{a.version}</small></th><td>{a.present}</td><td>{a.lighthouse.found}</td><td>{a.sightline.found}</td><td>{a.either}</td></tr>)}</tbody>
                </table>
              </div>
              <figure className="cmp-fig cmp-shot">
                <img src="/assets/news/planted-faults-test-page.webp" width={880} height={730} alt="The test page in a browser: a bakery site with two large headings, a tall beige banner that pushes the text down, opening hours in pale grey, and a patterned test picture." loading="lazy" decoding="async" />
                <figcaption>The test page, served here by the Go app. All seven apps show the same page.</figcaption>
              </figure>
              <h3>Why Sightline missed so much on React</h3>
              <p>A React single-page app sends an almost empty HTML file and builds the page with JavaScript. Sightline&rsquo;s command line reads that file and does not run the script, so it never saw the headings, links, photo or form.</p>
              <p>Its score hid the problem. It gave the React app {app('react').sightline.score} out of 100 and the Go version of the same page {app('go').sightline.score}. The higher score went to the page it had seen less of. Lighthouse does run the script and found {app('react').lighthouse.found}. Neither tool reported the broken link.</p>
              <p>To check your own site, open it and choose &ldquo;View page source&rdquo;. If your text is not in there, use an audit tool that opens a browser.</p>
              <h3>What the frameworks prevented</h3>
              <p>Next.js stopped three of the 24 faults without being asked. It added the viewport tag, compressed the page, and shrank our bitmap in transit (a JPEG would gain little from that). The React and Astro starter templates already include a viewport tag. Go, Rust, PHP and Django prevented none.</p>
              <p>We kept default settings, with PHP and Django on their built-in development servers. A production server or CDN in front would often add compression. The <a href={APPS_CODE}>code for all seven apps</a> and the <a href={APPS_DATA}>results file</a> are public.</p>
            </section>

            <section className="content-card news-start" id="real-sites" aria-labelledby="sites-h">
              <h2 id="sites-h">Do the scores agree on real websites?</h2>
              <p>Roughly. Sightline scored the same or lower on all four. These are SEO scores for the home page of each site.</p>
              <div className="cmp-scroll" tabIndex={0} role="region" aria-labelledby="sites-h">
                <table className="cmp-table">
                  <thead><tr><th scope="col">Site</th><th scope="col">Lighthouse SEO</th><th scope="col">Sightline SEO</th></tr></thead>
                  <tbody>{SITES.map(([s, l, o]) => <tr key={s}><th scope="row">{s}</th><td>{l}</td><td>{o}</td></tr>)}</tbody>
                </table>
              </div>
              <p>Web.dev has the widest gap, mostly because Sightline marks a page down for having no H1 and a seven-character title. Lighthouse does not score either. On github.com, part of the gap is the title-counting bug above. We left speed scores out, because one laptop on one connection is no basis for grading somebody else&rsquo;s site.</p>
            </section>

            <h2 className="news-h" id="how">How each audit tool works</h2>
            <p className="cmp-intro">We ran the first two. The other four are described from their own documentation: Search Console only reports on sites you own, and the rest need an account or a licence.</p>
            <nav className="news-jump" aria-label="Tools">{TOOLS.map((t) => <a key={t.id} href={`#${t.id}`}>{t.name}</a>)}</nav>
            <div className="news-grid">
              {TOOLS.map((t) => (
                <section className="content-card news-feature" id={t.id} key={t.id} aria-labelledby={`${t.id}-h`}>
                  <p className={t.tested ? 'cmp-tag tested' : 'cmp-tag'}>{t.tested ? 'We ran it' : 'From its documentation'}</p>
                  <h3 id={`${t.id}-h`}>{t.name}</h3>
                  <p>{t.how}</p>
                  <dl className="cmp-facts">
                    <div><dt>Good at</dt><dd>{t.good}</dd></div>
                    <div><dt>Limits</dt><dd>{t.skip}</dd></div>
                    <div><dt>Free</dt><dd>{t.free}</dd></div>
                    <div><dt>Paid</dt><dd>{t.paid}</dd></div>
                  </dl>
                  <p className="news-src">Sources: {t.sources.map(([label, href], i) => <span key={href}>{i > 0 && ', '}<a href={href}>{label}</a></span>)}</p>
                </section>
              ))}
            </div>

            <section className="content-card news-start" id="pick" aria-labelledby="pick-h">
              <h2 id="pick-h">Which one do you need?</h2>
              <p>Start from the question you have. Most small sites never need a paid plan to find out what is broken.</p>
              <div className="cmp-scroll" tabIndex={0} role="region" aria-labelledby="pick-h">
                <table className="cmp-table cmp-pick">
                  <thead><tr><th scope="col">Your situation</th><th scope="col">Use</th></tr></thead>
                  <tbody>{PICKS.map(([need, pick]) => <tr key={need}><th scope="row">{need}</th><td>{pick}</td></tr>)}</tbody>
                </table>
              </div>
            </section>

            <section className="content-card news-start" id="run-it" aria-labelledby="run-h">
              <h2 id="run-h">Run the test yourself</h2>
              <p>You need Chrome and Node.js 24. The script serves the broken page, runs both tools and prints the table.</p>
              <CopyCode code={`git clone ${REPO_URL}\ncd Sightline\nnpm install\nnpm run build\nnode benchmark/planted-faults.mts`} label="commands" />
              <p>Have a Screaming Frog, Ahrefs or Semrush licence? Add <code>--serve</code> to keep the test page running, point your crawler at <code>http://localhost:4173/</code> and count what it reports. Cloud crawlers will need a public address, so put the page on a tunnel first. <a href={`${REPO_URL}/issues/new/choose`}>Send us the result</a> and we will add it here with your name.</p>
              <h3>Run the seven apps</h3>
              <p>These also need Docker for Go, Rust and PHP, and Python with Django.</p>
              <CopyCode code={'for app in nextjs react astro; do npm install --prefix benchmark/apps/$app; done\nnode benchmark/apps/run.mts --runs 3'} label="commands" />
              <h3>Or check your own site with both</h3>
              <CopyCode code={'npx lighthouse https://your-site.com --view\nnpx @zubair-hussain/sightline https://your-site.com --html report.html'} label="commands" />
            </section>

            <section className="content-card news-start" id="engines" aria-labelledby="engines-h">
              <h2 id="engines-h">What Google, Bing and Brave ask for</h2>
              <p>An audit clears technical problems out of the way, and the content still has to earn its place. Each search engine publishes what it looks for.</p>
              <dl className="cmp-facts cmp-engines">
                {ENGINES.map((e) => <div key={e.name}><dt>{e.name}</dt><dd>{e.text} <a href={e.href}>{e.label}</a></dd></div>)}
              </dl>
            </section>

            <section className="content-card news-start news-faq" id="faq" aria-labelledby="faq-h">
              <h2 id="faq-h">Questions people ask</h2>
              {FAQ.map((f) => <div key={f.q}><h3>{f.q}</h3><p>{f.a}</p></div>)}
            </section>

            <div className="content-card news-start">
              <h2>Keep reading</h2>
              <p>See <a href="/news">everything the Sightline package does</a>, <a href="/package">install it</a>, or <a href="/app">audit a site in your browser</a>. The <a href="/glossary">SEO glossary</a> explains the terms on this page. Known problems are in the <a href={`${REPO_URL}/blob/main/docs/ISSUES.md`}>issue index</a>.</p>
              <p className="news-src">Prices and limits were read from each vendor&rsquo;s site on 22 December 2026 and can change. Product names belong to their owners, and none of them sponsored or reviewed this page.</p>
            </div>
          </div>
        </section>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      </main>
      <SiteFooter base="" />
    </>
  );
}
