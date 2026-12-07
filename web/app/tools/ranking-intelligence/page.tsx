import type { Metadata } from 'next';
import { integrationStatus } from '@engine/intelligence';
import { SiteHeader, SiteFooter } from '@/components/SiteChrome';
import { GscPanel } from '@/components/GscPanel';

export const metadata: Metadata = {
  title: 'Ranking Intelligence (beta)',
  description: 'Connect Google PageSpeed, Bing Webmaster and IndexNow to Sightline and get a ranking-readiness estimate for your pages.',
  alternates: { canonical: '/tools/ranking-intelligence' },
};

export const dynamic = 'force-static';

export default function RankingIntelligence() {
  // Configured flags depend on the server, so the page shows what each integration needs, not live state.
  const list = integrationStatus({});
  return (
    <>
      <SiteHeader />
      <main>
        <section className="tile tile-light legal-page">
          <div className="inner narrow">
            <p className="eyebrow">Sightline · Beta</p>
            <h1 className="display-lg">Ranking Intelligence</h1>
            <p className="lead">Audits tell you what is wrong. Ranking Intelligence adds search data and a ranking-readiness estimate, so you can see what to fix first.</p>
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
              <p>Keys are set on the server by whoever runs Sightline and are never sent to your browser. Self-hosting? See <a href="https://github.com/Zubair-hussain/Sightline/blob/main/docs/ranking-intelligence.md">the setup guide</a>.</p>
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
