import type { Metadata } from 'next';
import { pageMeta } from '@/lib/meta';
import { integrationStatus } from '@engine/intelligence';
import { SiteHeader, SiteFooter } from '@/components/SiteChrome';
import { PageHero } from '@/components/PageHero';
import { GscPanel } from '@/components/GscPanel';
import { INDEXING_URL } from '@/lib/content';

export const metadata: Metadata = {
  ...pageMeta({ title: "Ranking Intelligence: free ranking score · Sightline", description: "Connect Google Search Console, PageSpeed, Bing and IndexNow and get a free 0 to 100 ranking-readiness score for each page, with the top fixes.", path: "/tools/ranking-intelligence" }),
};

export const dynamic = 'force-static';

export default function RankingIntelligence() {
  // Configured flags depend on the server, so the page shows what each integration needs, not live state.
  const list = integrationStatus({});
  return (
    <>
      <SiteHeader />
      <main>
        <PageHero icon="chart" eyebrow="Free tool · Beta" title="Ranking Intelligence" lead="Audits tell you what is wrong. Ranking Intelligence adds search data and a ranking-readiness estimate, so you can see what to fix first." crumbs={[{ label: 'Tools', href: '/#tools' }, { label: 'Ranking Intelligence', href: '/tools/ranking-intelligence' }]} />
        <section className="tile tile-parchment legal-page page-body">
          <div className="inner narrow content-card">
            <div className="prose">
              <h2>Ranking readiness</h2>
              <p>A 0 to 100 estimate of how well a page is set up to rank, from your audit: content signals, technical SEO, crawlability, speed, and structured data. These weights are Sightline&apos;s own. Nobody outside Google or Bing knows their real ranking systems, so this measures how ready the page is, not where it will rank. Backlinks and content originality cannot be measured from one audit and are left out.</p>
              <h2>Integrations</h2>
              <ul>
                {list.map((i) => (
                  <li key={i.id}><strong>{i.name}</strong>{i.available ? '' : ' (planned)'}: {i.provides}. {i.access}.</li>
                ))}
              </ul>
              <h2>Your search data</h2>
              <GscPanel />
              <p>Not in Google yet? <a href={INDEXING_URL}>Send your sitemap to Google</a> with your own key, from your own browser.</p>
              <p>Keys are set on the server by whoever runs Sightline and are never sent to your browser. Self-hosting? See <a href="https://github.com/Zubair-hussain/Sightline/blob/main/docs/ranking-intelligence.md">the setup guide</a>.</p>
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
