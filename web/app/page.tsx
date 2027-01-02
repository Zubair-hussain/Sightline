import { HeroForm } from '@/components/HeroForm';
import { Downloads } from '@/components/Downloads';
import { McpSnippet } from '@/components/McpSnippet';
import { SiteHeader, SiteFooter } from '@/components/SiteChrome';
import { FooterArt } from '@/components/Engraving';
import { HeroRider } from '@/components/HeroRider';
import { Reveal } from '@/components/Reveal';
import { NewLabel } from '@/components/NewLabel';
import { readTerms } from '@/lib/terms';
import { readPrivacy } from '@/lib/privacy';
import { Testimonials } from '@/components/Testimonials';
import { FEATURES, FAQ, LOOKS, lookAlt, MCP_TOOLS } from '@/lib/content';
import { GUIDES, guidePath } from '@/lib/guides';
import { INDEXING_URL, REPO_URL, SITE_URL } from '@/lib/content';
import { Glyph, FEATURE_ICON, ReportPreview, StepArt } from '@/components/Visuals';

const faqJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: FAQ.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
};

const videoJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'VideoObject',
  name: 'How to audit a website with Sightline: on the web, Windows and Mac',
  description: 'Three ways to run a Sightline audit: in your browser at sightaud.com/app, with the Windows installer, and with the macOS .dmg.',
  thumbnailUrl: `${SITE_URL}/assets/how-to-audit-poster.jpg`,
  contentUrl: `${SITE_URL}/assets/how-to-audit.mp4`,
  uploadDate: '2026-12-03',
  duration: 'PT47S',
  inLanguage: 'en',
};

const STEPS: { n: 1 | 2 | 3; title: string; text: string }[] = [
  { n: 1, title: 'Type your address', text: 'Any public website. No sign-up, no card, nothing to install for the web audits.' },
  { n: 2, title: 'Get your scores', text: 'SEO, links, security, speed and Cloudflare in about 30 seconds, each scored out of 100.' },
  { n: 3, title: 'Fix what matters', text: 'Every problem says why it matters and how to fix it, ordered so the biggest wins come first.' },
];

const TOOLS = [
  { href: '/tools/og-checker', icon: 'share', badge: 'New', title: 'Open Graph checker', text: 'See how your link looks on Facebook, LinkedIn, X and WhatsApp. No picture? Generate one from your title.' },
  { href: '/tools/sitemap-generator', icon: 'sitemap', badge: 'Free', title: 'Sitemap generator', text: 'Enter a domain, get its URL map, a ready sitemap.xml and setup steps for WordPress, Shopify, Next.js and more.' },
  { href: '/tools/search-lab', icon: 'eye', badge: 'Beta', title: 'Impression check', text: 'See how a search engine might rank your pages and how many impressions and clicks each one would get.' },
  { href: '/tools/ranking-intelligence', icon: 'chart', badge: 'Beta', title: 'Ranking Intelligence', text: 'Real numbers from Google Search Console, PageSpeed and Bing, side by side with the audit.' },
  { href: INDEXING_URL, icon: 'search', badge: 'New', title: 'Google indexing', text: 'Send your sitemap to Google from your own browser with your own key, and see each answer as it arrives.' },
  { href: '/weekly-report', icon: 'mail', badge: 'Free', title: 'Weekly report', text: 'Your score, what changed and the top three fixes, in your inbox every week.' },
];

const STATS: [string, string][] = [['10', 'audits in one report'], ['30 s', 'for a web audit'], ['3', 'desktop platforms'], ['0', 'sign-ups needed']];

const howToJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'HowTo',
  name: 'How to audit a website with Sightline',
  totalTime: 'PT1M',
  step: STEPS.map((s) => ({ '@type': 'HowToStep', position: s.n, name: s.title, text: s.text, url: `${SITE_URL}/#how` })),
};

function SectionHead({ eyebrow, title, lead }: { eyebrow?: string; title: string; lead?: string }) {
  return (
    <header className="sec-head">
      {eyebrow && <p className="sec-eyebrow">{eyebrow}</p>}
      <h2 className="display-lg">{title}</h2>
      {lead && <p className="sec-lead">{lead}</p>}
    </header>
  );
}

/** Words people search for; published as structured data (keywords and about), not shown on the page. */
const TERMS: [string, string][] = [
  ['Website audit', '/app'], ['Free SEO checker', '/app'], ['Technical SEO audit', '/app'], ['Core Web Vitals', '/glossary'], ['Lighthouse score', '/app'],
  ['Broken link checker', '/app'], ['Open Graph checker', '/tools/og-checker'], ['OG image generator', '/tools/og-checker#generate'], ['OG image test', '/tools/og-checker'], ['Twitter card validator', '/tools/og-checker'], ['Link preview', '/guides/open-graph-tags'],
  ['sitemap.xml generator', '/tools/sitemap-generator'], ['robots.txt', '/glossary'], ['Hreflang checker', '/app'], ['Canonical tag', '/glossary'], ['Meta description', '/glossary'],
  ['Schema markup', '/glossary'], ['Page speed test', '/app'], ['Mobile-friendly test', '/app'], ['Cloudflare audit', '/app'], ['Security headers', '/app'],
  ['Exposed secrets scan', '/app'], ['Accessibility checker', '/app'], ['Memory leak detector', '/app'], ['Code coverage', '/app'], ['Image SEO', '/guides/image-seo'],
  ['AI Overviews', '/blogs'], ['GEO and AEO', '/glossary'], ['llms.txt', '/llms.txt'], ['E-E-A-T', '/glossary'], ['Crawlability', '/glossary'],
  ['Indexability', '/glossary'], ['Search ranking', '/guides/how-search-ranking-works'], ['Launch checklist', '/guides/test-case-format'], ['Weekly SEO report', '/weekly-report'], ['MCP server', '#ai'],
  ['Free website grader', '/app'], ['Site health score', '/app'], ['SEO glossary', '/glossary'], ['Impression check', '/tools/search-lab'], ['Ranking readiness', '/tools/ranking-intelligence'],
];

export default function Home() {
  return (
    <>
      <SiteHeader base="" />

      <div className="sub-nav">
        <a className="sn-brand" href="/"><img src="/assets/icon.svg" width={24} height={24} alt="Sightline logo" aria-hidden="true" />Sightline</a>
        <div className="links">
          <a href="#how">How it works</a>
          <a href="#features">10 audits</a>
          <a href="#tools">Free tools</a>
          <a href="#download">Download</a>
        </div>
        <a className="btn btn-primary btn-small" href="/app">Audit a website</a>
      </div>

      <Reveal />
      <main className="home">
        <section className="home-hero">
          <div className="hh-inner">
            <div className="hh-copy">
              <h1 className="hero-display">Every detail.<br />Audited.</h1>
              <p className="hh-lead">SEO, broken links, security, speed, Cloudflare, iPhone and memory leaks, checked in one place and explained in plain language.</p>
              <HeroForm />
              <ul className="hh-trust">
                <li><Glyph name="shield" size={16} /> Reports are not stored</li>
                <li><Glyph name="monitor" size={16} /> Windows, Mac, Linux</li>
                <li><Glyph name="code" size={16} /> MIT licensed</li>
              </ul>
            </div>
            <div className="hh-visual"><ReportPreview /></div>
          </div>
          <div className="hh-engrave" aria-hidden="true"><FooterArt cream="#e4e7ec" id="hz" className="eng-horizon" rider={false} /><HeroRider /></div>
        </section>

        <section className="stats" aria-label="Sightline in numbers">
          <ul>{STATS.map(([n, l]) => <li key={l}><strong>{n}</strong><span>{l}</span></li>)}</ul>
        </section>

        <section className="tile tile-light" id="how">
          <div className="inner">
            <SectionHead eyebrow="How it works" title="Three steps. About a minute." lead="You do not need to know SEO. Sightline tells you what is wrong and what to do about it." />
            <ol className="how-grid">
              {STEPS.map((s) => (
                <li className="how-card" key={s.n}>
                  <div className="how-art"><StepArt step={s.n} /></div>
                  <span className="how-num">{s.n}</span>
                  <h3>{s.title}</h3>
                  <p>{s.text}</p>
                </li>
              ))}
            </ol>
            <p className="sec-cta"><a className="btn btn-primary" href="/app">Start your free audit</a></p>
          </div>
          <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(howToJsonLd) }} />
        </section>

        <section className="tile tile-dark on-dark" id="features">
          <div className="inner">
            <SectionHead eyebrow="What it checks" title="Ten audits. One report." lead="Every finding says what is wrong, why it matters and how to fix it." />
            <div className="feat-grid">
              {FEATURES.map((f, i) => (
                <article className="feat-card" key={f.name} tabIndex={0} data-reveal style={{ ['--i' as string]: i }}>
                  <span className="feat-icon"><Glyph name={FEATURE_ICON[f.name] ?? 'spark'} /></span>
                  <h3>{f.name} {f.app && <span className="badge">App</span>}</h3>
                  <p className="feat-short">{f.desc.split(/(?<=[.!?])\s/)[0]}</p>
                  <span className="feat-hint" aria-hidden="true">Hover to read more</span>
                  <div className="feat-more" role="note">
                    <strong>{f.name}</strong>
                    <p>{f.desc}</p>
                  </div>
                </article>
              ))}
            </div>
            {/* Phones: the same audits as a slow, endless news ticker (the grid above stays in the page for readers and search engines). */}
            <div className="feat-ticker" aria-hidden="true">
              <div className="ft-track">
                {[...FEATURES, ...FEATURES].map((f, i) => (
                  <div className="ft-row" key={i}>
                    <span className="feat-icon"><Glyph name={FEATURE_ICON[f.name] ?? 'spark'} /></span>
                    <div>
                      <strong>{f.name} {f.app && <span className="badge">App</span>}</strong>
                      <p>{f.desc.split(/(?<=[.!?])\s/)[0]}</p>
                    </div>
                    <span className="ft-no">{String((i % FEATURES.length) + 1).padStart(2, '0')}</span>
                  </div>
                ))}
              </div>
            </div>
            <p className="feat-note">Audits marked <span className="badge">App</span> open your page in a real browser engine, so they run in the free desktop app.</p>
          </div>
        </section>

        <section className="tile tile-parchment" id="tools">
          <div className="inner">
            <SectionHead eyebrow="Free tools" title="More than an audit." lead="Small tools for the jobs that come after the report." />
            <div className="tool-grid">
              {TOOLS.map((t) => (
                <a className="tool-card" href={t.href} key={t.href}>
                  <span className="tool-icon"><Glyph name={t.icon} size={26} /></span>
                  {t.badge === 'New' ? <NewLabel href={t.href} className="tool-badge" /> : <span className="tool-badge">{t.badge}</span>}
                  <h3>{t.title}</h3>
                  <p>{t.text}</p>
                  <span className="tool-go">Open <span aria-hidden="true">→</span></span>
                </a>
              ))}
            </div>
          </div>
        </section>

        <section className="tile tile-light" id="ways">
          <div className="inner">
            <SectionHead eyebrow="Use it your way" title="Browser, desktop or AI." lead="No code needed. Developers get a command line and AI integration too." />
            <div className="way-grid">
              <div className="way-card">
                <span className="feat-icon"><Glyph name="globe" /></span>
                <p className="way-kind">In your browser</p>
                <h3>Nothing to install</h3>
                <p>SEO, hreflang, links, website health and Cloudflare. Export PDF, HTML, JSON and the test plan.</p>
                <a className="btn btn-primary btn-small" href="/app">Open the web app</a>
              </div>
              <div className="way-card featured">
                <span className="feat-icon"><Glyph name="monitor" /></span>
                <p className="way-kind">Desktop app</p>
                <h3>All 10 audits</h3>
                <p>Adds Lighthouse-style scores, code coverage, iPhone and iPad, and memory leaks. Unlimited audits, branded PDF reports, and 100 languages on Mac and Linux.</p>
                <a className="btn btn-primary btn-small" href="#download">Download free</a>
              </div>
              <div className="way-card">
                <span className="feat-icon"><Glyph name="terminal" /></span>
                <p className="way-kind">AI apps and developers</p>
                <h3>MCP and command line</h3>
                <p>Ask Cursor, Claude or VS Code to audit your site, or fail a CI build when the score drops.</p>
                <a className="btn btn-secondary btn-small" href="#ai">Set it up</a>
              </div>
            </div>
          </div>
        </section>

        <section className="tile tile-dark on-dark" id="watch">
          <div className="inner">
            <SectionHead eyebrow="Watch" title="See it in 47 seconds." lead="An audit on the web, on Windows and on a Mac." />
            <figure className="watch">
              <video controls muted loop playsInline preload="metadata" poster="/assets/how-to-audit-poster.jpg" width={1280} height={720} aria-label="How to audit a website with Sightline on the web, Windows and Mac">
                <source src="/assets/how-to-audit.mp4" type="video/mp4" />
                <a href="/assets/how-to-audit.mp4">Watch the how-to-audit video</a>
              </video>
            </figure>
            <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(videoJsonLd) }} />
          </div>
        </section>

        <section className="tile tile-light" id="looks">
          <div className="inner">
            <SectionHead eyebrow="Themes and layouts" title="Make it yours." lead="13 themes and 13 layouts for the Mac. Put any theme on any layout." />
            <div className="grid cols-3 looks">
              {LOOKS.map((l) => (
                <figure key={l.img}>
                  <img src={`/assets/looks/${l.img}.webp`} srcSet={`/assets/looks/${l.img}-480.webp 480w, /assets/looks/${l.img}.webp 960w`} sizes="(max-width: 640px) 92vw, (max-width: 1000px) 46vw, 340px" alt={lookAlt(l)} width={960} height={640} loading="lazy" decoding="async" />
                  <figcaption><strong>{l.layout}</strong> in {l.theme}. <span className="muted">{l.desc}</span></figcaption>
                </figure>
              ))}
            </div>
            <p><a className="btn btn-primary btn-small" href="#download">Download for Mac</a></p>
          </div>
        </section>

        <section className="tile tile-parchment" id="ai">
          <div className="inner narrow">
            <SectionHead eyebrow="AI apps" title="Connect your AI apps." lead="Sightline speaks MCP (Model Context Protocol), so AI assistants can audit websites for you." />
            <ol className="steps">
              <li><strong>Install the desktop app</strong> and open <em>Settings → Connect AI apps</em>.</li>
              <li><strong>Copy the snippet</strong> for your AI app: Cursor (<em>Settings → MCP</em>) or Claude Desktop use the first one, VS Code (<em>.vscode/mcp.json</em>) uses the second.</li>
              <li><strong>Ask</strong>: “Audit example.com and tell me what to fix first” or “Generate a launch-day test plan for example.com”.</li>
            </ol>
            <McpSnippet />
            <p className="caption muted">Tools: {MCP_TOOLS.join(', ')}.</p>
          </div>
        </section>

        <section className="tile tile-light" id="testcases">
          <div className="inner">
            <SectionHead eyebrow="Launch day" title="Test cases for launch day." lead="Every audit becomes a test plan: an id, a priority from P0 to P2, steps and an expected result. Export it as CSV, Markdown or a Playwright file, or fail a CI build when the score drops." />
            <p><a className="btn btn-primary btn-small" href="/guides/test-case-format">How to write test cases</a></p>
            <div className="grid cols-3 ways">
              {GUIDES.map((g) => (
                <div className="card" key={g.slug}>
                  <p className="eyebrow">Guide</p>
                  <h3 className="tagline">{g.short}</h3>
                  <p className="caption">{g.description}</p>
                  <a className="btn btn-secondary btn-small" href={guidePath(g)}>Read the guide</a>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="tile tile-parchment" id="community">
          <div className="inner">
            <SectionHead eyebrow="Community scenarios" title="What people ask before they audit" lead="Invented examples of the questions and doubts we hear about SEO audits. They are illustrations, not customer reviews." />
            <Testimonials />
          </div>
        </section>

        <section className="tile tile-dark on-dark" id="download">
          <div className="inner">
            <SectionHead eyebrow="Download" title="Download Sightline." lead="Free and open source for Windows, macOS and Linux." />
            <Downloads termsVersion={`${readTerms().version}+${readPrivacy().version}`} />
          </div>
        </section>

        {/* Search terms for search engines: structured data only, nothing hidden on the page. */}
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({ '@context': 'https://schema.org', '@type': 'WebPage', name: 'Sightline: free website audit', image: LOOKS.map((l) => ({ '@type': 'ImageObject', contentUrl: `${SITE_URL}/assets/looks/${l.img}.webp`, width: 960, height: 640, caption: lookAlt(l), creditText: 'Sightline', creator: { '@id': `${SITE_URL}/#org` }, copyrightNotice: 'Sightline', license: 'https://opensource.org/licenses/MIT', acquireLicensePage: REPO_URL })), url: SITE_URL, keywords: TERMS.map(([t]) => t).join(', '), about: TERMS.map(([t]) => ({ '@type': 'Thing', name: t })) }) }} />

        <section className="tile tile-light" id="faq">
          <div className="inner narrow faq">
            <SectionHead eyebrow="FAQ" title="Questions." />
            {FAQ.map((f) => (
              <details key={f.q}><summary>{f.q}</summary><p>{f.a}</p></details>
            ))}
          </div>
          <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }} />
        </section>
      </main>

      <SiteFooter base="" />
    </>
  );
}
