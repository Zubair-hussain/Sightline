import { REPO_URL } from '@/lib/content';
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
        { label: 'Sitemap generator', href: '/tools/sitemap-generator', icon: 'features', badge: 'Free' },
        { label: 'Weekly report', href: '/weekly-report', icon: 'how', badge: 'Free' },
      ],
    },
    {
      title: 'OTHER',
      items: [
        { label: 'Web app', href: '/app', icon: 'home' },
        { label: 'Privacy', href: '/privacy', icon: 'help' },
        { label: 'GitHub', href: REPO_URL, icon: 'github', external: true },
      ],
    },
  ];
  return <Sidebar sections={sections} />;
}

export function SiteFooter({ base = '/' }: { base?: '' | '/' }) {
  return (
    <footer className="site-footer">
      <div className="inner">
        <div className="legal">
          <span>Sightline — open-source website audits for Windows, macOS, Linux and the web.</span>
          <span><a href="/app">Web app</a> · <a href={`${base}#download`}>Download</a> · <a href="/guides/test-case-format">Test cases</a> · <a href="/guides">Guides</a> · <a href="/glossary">SEO glossary</a> · <a href="/blogs">Blog</a> · <a href="/terms">Terms</a> · <a href="/privacy">Privacy</a> · <a href={REPO_URL}>GitHub</a> · <a href="/llms.txt">llms.txt</a></span>
        </div>
        <p className="muted">Scores are heuristics. Verify critical findings before acting on them. Lighthouse is a trademark of Google LLC; Sightline is not affiliated with Google.</p>
        {/* Launch badge from Fazier (kept in the page HTML for their verification; styled quietly). */}
        <p className="launch-badge">
          <a href="https://fazier.com/launches/sightaud.com" target="_blank" rel="noopener">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="https://fazier.com/api/v1//public/badges/launch_badges.svg?badge_type=launched&theme=light" width={120} height={40} alt="Fazier badge" loading="lazy" />
          </a>
        </p>
      </div>
    </footer>
  );
}
