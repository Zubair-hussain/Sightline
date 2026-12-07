import { HeroForm } from '@/components/HeroForm';
import { Downloads } from '@/components/Downloads';
import { McpSnippet } from '@/components/McpSnippet';
import { SiteHeader, SiteFooter } from '@/components/SiteChrome';
import { readTerms } from '@/lib/terms';
import { readPrivacy } from '@/lib/privacy';
import { Testimonials } from '@/components/Testimonials';
import { FEATURES, FAQ, MCP_TOOLS } from '@/lib/content';
import { GUIDES, guidePath } from '@/lib/guides';
import { SITE_URL } from '@/lib/content';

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

export default function Home() {
  return (
    <>
      <SiteHeader base="" />

      <div className="sub-nav">
        <div className="title">Sightline</div>
        <div className="links">
          <a href="#features">10 audits</a>
          <a href="#download">Windows · Mac · Linux</a>
        </div>
        <a className="btn btn-primary btn-small" href="/app">Audit a website</a>
      </div>

      <main>
        <section className="tile tile-parchment hero">
          <div className="inner">
            <p className="eyebrow">Sightline</p>
            <h1 className="hero-display">Every detail. Audited.</h1>
            <p className="lead">SEO, Lighthouse-style scores, broken links, security, speed, Cloudflare, iPhone and memory leaks — checked in one place, explained in plain language.</p>
            <HeroForm />
            <figure className="shot">
              <video controls muted loop autoPlay playsInline preload="metadata" poster="/assets/how-to-audit-poster.jpg" width={1280} height={720} aria-label="How to audit a website with Sightline on the web, Windows and Mac">
                <source src="/assets/how-to-audit.mp4" type="video/mp4" />
                <a href="/assets/how-to-audit.mp4">Watch the how-to-audit video</a>
              </video>
              <figcaption className="caption muted">47 seconds: audit on the web, on Windows (.exe) and on a Mac (.dmg).</figcaption>
            </figure>
            <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(videoJsonLd) }} />
          </div>
        </section>

        <section className="tile tile-dark on-dark" id="features">
          <div className="inner">
            <h2 className="display-lg">Ten audits. One report.</h2>
            <p className="lead muted">Every finding says what is wrong, why it matters and how to fix it.</p>
            <div className="grid site-features">
              {FEATURES.map((f) => (
                <div className="feature-card" key={f.name}>
                  <h3 className="name">{f.name} {f.app && <span className="badge">App</span>}</h3>
                  <p className="desc">{f.desc}</p>
                </div>
              ))}
            </div>
            <p className="caption muted" style={{ marginTop: 32 }}>Audits marked <span className="badge">App</span> need a real browser engine, so they run in the free desktop app.</p>
          </div>
        </section>

        <section className="tile tile-light" id="ways">
          <div className="inner">
            <h2 className="display-lg">Use it your way.</h2>
            <p className="lead">No code needed. Developers get a CLI and AI integration too.</p>
            <div className="grid cols-3 ways">
              <div className="card">
                <p className="eyebrow">Desktop app</p>
                <h3 className="tagline">All 10 audits</h3>
                <p className="caption">Including Lighthouse-style scores, code coverage, iPhone & iPad and memory leaks. Unlimited audits, branded PDF reports, launch-day test plans, 14 languages.</p>
                <a className="btn btn-primary btn-small" href="#download">Download</a>
              </div>
              <div className="card">
                <p className="eyebrow">In your browser</p>
                <h3 className="tagline">Nothing to install</h3>
                <p className="caption">SEO, hreflang, links, website health and Cloudflare. Export PDF, HTML, JSON and the test plan.</p>
                <a className="btn btn-secondary btn-small" href="/app">Open web app</a>
              </div>
              <div className="card">
                <p className="eyebrow">AI apps & developers</p>
                <h3 className="tagline">MCP & command line</h3>
                <p className="caption">Ask Cursor or VS Code to “audit my site”, or run audits in CI with a pass/fail score.</p>
                <a className="btn btn-secondary btn-small" href="#ai">Set up</a>
              </div>
            </div>
          </div>
        </section>

        <section className="tile tile-parchment" id="ai">
          <div className="inner narrow">
            <h2 className="display-lg">Connect your AI apps.</h2>
            <p className="lead">Sightline speaks MCP (Model Context Protocol), so AI assistants can audit websites for you.</p>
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
            <h2 className="display-lg">Test cases for launch day.</h2>
            <p className="lead">Every audit becomes a test plan: an id, a priority from P0 to P2, steps and an expected result. Export it as CSV, Markdown or a Playwright file, or fail a CI build when the score drops.</p>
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
            <p className="eyebrow">Community scenarios</p>
            <h2 className="display-lg">What people ask before they audit</h2>
            <p className="lead">Invented examples of the questions and doubts we hear about SEO audits. They are illustrations, not customer reviews.</p>
            <Testimonials />
          </div>
        </section>

        <section className="tile tile-dark on-dark" id="download">
          <div className="inner">
            <h2 className="display-lg">Download Sightline.</h2>
            <p className="lead muted">Free and open source for Windows, macOS and Linux.</p>
            <Downloads termsVersion={`${readTerms().version}+${readPrivacy().version}`} />
          </div>
        </section>

        <section className="tile tile-light" id="faq">
          <div className="inner narrow faq">
            <h2 className="display-lg">Questions.</h2>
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
