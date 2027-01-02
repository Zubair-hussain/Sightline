import { INDEXING_URL, REPO_URL } from '@/lib/content';
import { FooterArt } from './Engraving';
import { HeroRider } from './HeroRider';
import { Glyph } from './Visuals';
import { Sidebar, type SideSection } from './Sidebar';

/** Section links point at the homepage; on the homepage itself `base` is '' so they stay in-page anchors. */
export function SiteHeader({ base = '/' }: { base?: '' | '/' }) {
  const sections: SideSection[] = [
    {
      title: 'MENU',
      items: [
        { label: 'Features', href: `${base}#features`, icon: 'features' },
        { label: 'How it works', href: `${base}#how`, icon: 'how' },
        { label: 'Free tools', href: `${base}#tools`, icon: 'features' },
        { label: 'AI apps', href: `${base}#ai`, icon: 'ai' },
        { label: 'Download', href: `${base}#download`, icon: 'download', badge: 'Free' },
        { label: 'Package (CLI and AI)', href: '/package', icon: 'terminal', badge: 'New' },
        { label: 'News', href: '/news', icon: 'news', badge: 'New' },
        { label: 'Test cases', href: `${base}#testcases`, icon: 'tests' },
        {
          label: 'Learn', href: '/guides', icon: 'learn',
          children: [
            { label: 'Guides', href: '/guides', color: '#2997ff' },
            { label: 'Blog', href: '/blogs', color: '#30d158' },
            { label: 'SEO glossary', href: '/glossary', color: '#bf5af2' },
            { label: 'FAQ', href: `${base}#faq`, color: '#ffb340' },
          ],
        },
      ],
    },
    {
      title: 'TOOLS',
      items: [
        { label: 'Ranking Intelligence', href: '/tools/ranking-intelligence', icon: 'ai', badge: 'Beta' },
        { label: 'Impression check', href: '/tools/search-lab', icon: 'tests', badge: 'Beta' },
        { label: 'Google indexing', href: INDEXING_URL, icon: 'news', badge: 'New' },
        { label: 'Open Graph checker', href: '/tools/og-checker', icon: 'features', badge: 'New' },
        { label: 'Sitemap generator', href: '/tools/sitemap-generator', icon: 'features', badge: 'Free' },
        { label: 'Weekly report', href: '/weekly-report', icon: 'how', badge: 'Free' },
      ],
    },
    {
      title: 'OTHER',
      items: [
        { label: 'Web app', href: '/app', icon: 'home' },
        { label: 'Feedback', href: '/feedback', icon: 'pen', badge: 'New' },
        { label: 'Privacy', href: '/privacy', icon: 'help' },
        { label: 'GitHub', href: REPO_URL, icon: 'github', external: true },
      ],
    },
  ];
  return <Sidebar sections={sections} />;
}

export function SiteFooter({ base = '/' }: { base?: '' | '/' }) {
  const cols: { title: string; links: [string, string][] }[] = [
    { title: 'Product', links: [['Web app', '/app'], ['Download', `${base}#download`], ['Package', '/package'], ['News', '/news'], ['How it works', `${base}#how`], ['Test cases', '/guides/test-case-format'], ['Feedback', '/feedback'], ['GitHub', REPO_URL]] },
    { title: 'Free tools', links: [['Open Graph checker', '/tools/og-checker'], ['Sitemap generator', '/tools/sitemap-generator'], ['Impression check', '/tools/search-lab'], ['Google indexing', INDEXING_URL], ['Ranking Intelligence', '/tools/ranking-intelligence'], ['Weekly report', '/weekly-report']] },
    { title: 'Learn', links: [['Guides', '/guides'], ['Blog', '/blogs'], ['SEO glossary', '/glossary'], ['llms.txt', '/llms.txt']] },
  ];
  return (
    <footer className="site-footer eng-footer">
      <div className="inner ef-inner">
        <div className="ef-brand">
          <a className="ef-logo" href="/"><img src="/assets/icon.svg" width={36} height={36} alt="Sightline logo" aria-hidden="true" />Sightline</a>
          <p>Open-source website audits that inspire, inform and fix, every detail in plain language.</p>
          <ul className="ef-contact">
            <li><Glyph name="mail" size={16} /><a href="mailto:report@sightaud.com">report@sightaud.com</a></li>
            <li><Glyph name="globe" size={16} />Windows, macOS, Linux and the web</li>
          </ul>
          <p className="ef-social">
            <a href={REPO_URL} aria-label="Sightline on GitHub" rel="noopener"><Glyph name="code" size={18} /></a>
            <a href="/llms.txt" aria-label="llms.txt for AI assistants"><Glyph name="doc" size={18} /></a>
            <a href="/blogs" aria-label="Blog"><Glyph name="pen" size={18} /></a>
          </p>
        </div>
        {cols.map((c) => (
          <nav key={c.title} className="ef-col" aria-label={c.title}>
            <h2>{c.title}</h2>
            <ul>{c.links.map(([l, h]) => <li key={l}><a href={h}>{l}</a></li>)}</ul>
          </nav>
        ))}
        <div className="ef-col ef-news">
          <h2>Weekly report</h2>
          <p>Get your site's score and the three issues to fix first, by email every week.</p>
          <a className="ef-sub" href="/weekly-report"><span>Enter your email</span><b aria-hidden="true">→</b></a>
        </div>
      </div>
      <div className="ef-legal">
        <p>Scores are heuristics. Verify critical findings before acting on them. Lighthouse is a trademark of Google LLC; Sightline is not affiliated with Google.</p>
        <p><a href="/privacy">Privacy Policy</a> <span aria-hidden="true">|</span> <a href="/terms">Terms of Use</a> <span aria-hidden="true">|</span> <a href="/llms.txt">llms.txt</a></p>
        {/* Launch badge from Fazier (kept in the page HTML for their verification; styled quietly). */}
        <p className="launch-badge">
          <a href="https://fazier.com/launches/sightaud.com" target="_blank" rel="noopener">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="https://fazier.com/api/v1//public/badges/launch_badges.svg?badge_type=launched&theme=light" width={120} height={40} alt="Sightline is launched on Fazier" loading="lazy" />
          </a>
        </p>
      </div>
      <div className="ef-ground"><FooterArt rider={false} /><HeroRider /></div>
    </footer>
  );
}
