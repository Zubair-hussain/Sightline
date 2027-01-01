import type { Metadata } from 'next';
import { SiteHeader, SiteFooter } from '@/components/SiteChrome';
import { PageHero } from '@/components/PageHero';
import { CopyCode } from '@/components/CopyCode';
import { SITE_URL } from '@/lib/content';
import { OG_IMAGE } from '@/lib/meta';

const TITLE = 'Install Sightline: command line and AI package';
const DESCRIPTION = 'Install the Sightline command line and MCP server with one npm command, run audits in CI and connect your AI editor. No clone needed.';

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: '/package' },
  openGraph: { type: 'website', url: '/package', title: TITLE, description: DESCRIPTION, images: [OG_IMAGE] },
  twitter: { card: 'summary_large_image', title: TITLE, description: DESCRIPTION, images: [OG_IMAGE] },
};
export const dynamic = 'force-static';

const STEPS = [
  { t: 'Run it with npx', c: 'npx @zubair-hussain/sightline https://your-site.com --html report.html' },
  { t: 'Or install it once', c: 'npm install -g @zubair-hussain/sightline\nsightline https://your-site.com' },
];
const MCP = `{
  "mcpServers": {
    "sightline": {
      "command": "npx",
      "args": ["-y", "--package=@zubair-hussain/sightline", "sightline-mcp"]
    }
  }
}`;

export default function PackagePage() {
  const jsonLd = {
    '@context': 'https://schema.org', '@type': 'SoftwareApplication', name: 'Sightline command line and MCP server', url: `${SITE_URL}/package`,
    applicationCategory: 'DeveloperApplication', operatingSystem: 'Windows, macOS, Linux', offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
    description: DESCRIPTION,
  };
  return (
    <>
      <SiteHeader />
      <main>
        <PageHero icon="terminal" eyebrow="Package" title="Install it your way." lead="The same engine as the desktop app, as a command line for your terminal and CI, and as an MCP server for your AI editor."
          crumbs={[{ label: 'Download', href: '/#download' }, { label: 'Package', href: '/package' }]} />
        <section className="tile tile-parchment page-body">
          <div className="inner narrow content-card">
            <div className="pk-gif">
              <img src="/assets/install.gif" width={720} height={360} alt="Terminal showing an npm install and a Sightline audit" loading="lazy" />
              <span>Illustration of the install</span>
            </div>
            <div className="prose">
              <h2>Install with one command</h2>
              <p>You need Node.js 20 or newer. Nothing to clone: npm downloads the package for you.</p>
              {STEPS.map((s, i) => (
                <div className="pk-step" key={s.t}>
                  <span className="pk-n">{i + 1}</span>
                  <div><h3>{s.t}</h3><CopyCode code={s.c} /></div>
                </div>
              ))}
              <h2>Use it in CI</h2>
              <p>Add <code>--fail-under 80</code> to stop a build when the score drops below 80. The command exits with code 1 in that case.</p>
              <h2>Make share pictures</h2>
              <p>Give it a title or a page address and it draws the picture people see when your link is shared. It works on your computer, with exact text. Your AI editor can do it too, with the <code>make_og_image</code> tool.</p>
              <CopyCode code={'npx @zubair-hussain/sightline og "48 hours in Lisbon" --count 4'} />
              <h2>Connect your AI editor</h2>
              <p>Add this to your MCP settings (Cursor, Claude Desktop and others). It runs the seven server-side checks; the iPhone, memory and code coverage audits need the desktop app.</p>
              <CopyCode code={MCP} label="MCP settings" />
              <h2>Prefer an app?</h2>
              <p>Everything lives at <a href="https://sightaud.com">sightaud.com</a>. <a href="/#download">Download the desktop app</a> for Windows, macOS or Linux, or <a href="/app">use the web app</a> with nothing to install.</p>
            </div>
          </div>
        </section>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      </main>
      <SiteFooter base="" />
    </>
  );
}
