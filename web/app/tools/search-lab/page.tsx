import type { Metadata } from 'next';
import { pageMeta } from '@/lib/meta';
import { SiteHeader, SiteFooter } from '@/components/SiteChrome';
import { PageHero } from '@/components/PageHero';
import { INDEXING_URL, SITE_URL } from '@/lib/content';

export const metadata: Metadata = {
  ...pageMeta({ title: "Impression check: simulate search ranking · Sightline", description: "Search Lab ranks your pages with BM25 and simulates impressions, clicks, CTR and position. It is a simulation: it never contacts Google.", path: "/tools/search-lab" }),
  keywords: ['BM25 search simulator', 'search ranking simulator', 'CTR by position', 'SEO simulation', 'average position', 'search engine crawler simulator'],
};
export const dynamic = 'force-static';

const TOOL = 'https://search-lab.sightaud.com';
const REPO = 'https://github.com/Zubair-hussain/Sightline/tree/main/search-lab';

export default function SearchLab() {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: 'Sightline Search Lab',
    url: `${SITE_URL}/tools/search-lab`,
    isPartOf: { '@type': 'WebSite', name: 'Sightline', url: SITE_URL },
    about: ['BM25', 'click-through rate by position', 'SEO simulation'],
  };
  return (
    <>
      <SiteHeader />
      <main>
        <PageHero icon="eye" eyebrow="Free tool · Beta" title="Impression check" lead="Add a few pages and a search phrase, and Search Lab shows how a search engine might rank them, and what would happen next: impressions, clicks, click-through rate and average position, with a plain reason for each page." crumbs={[{ label: 'Tools', href: '/#tools' }, { label: 'Impression check', href: '/tools/search-lab' }]}>
          <a className="btn btn-primary" href={TOOL} target="_blank" rel="noopener">Open Search Lab</a>
        </PageHero>
        <section className="tile tile-parchment legal-page page-body">
          <div className="inner narrow content-card">
            <div className="prose">
              <h2>It is a simulation</h2>
              <p>The simulation never contacts Google, Google Analytics or Search Console, and it never creates fake traffic anywhere. Nothing is stored: pages you add live only in your browser and in the request.</p>
              <h2>How it works</h2>
              <ul>
                <li><strong>Ranking.</strong> BM25 over the title (weighted three times), the description (twice) and the body, with a small stemmer so &ldquo;audit&rdquo; and &ldquo;audits&rdquo; match.</li>
                <li><strong>Results page.</strong> Titles are cut near 60 characters and snippets near 155, the way a results page shortens them, so you see what a searcher sees.</li>
                <li><strong>Simulated searchers.</strong> Quick skimmers, careful readers and thorough researchers click at published click-through averages by position. Runs are seeded, so the same input gives the same answer.</li>
                <li><strong>46 SEO topics.</strong> The <a href="/glossary">SEO glossary</a> explains each one in plain English.</li>
              </ul>
              <h2>Watch it work</h2>
              <p>Each run shows its steps with the real numbers: the pages it read, the words in the index, how each phrase was ranked and how many simulated searchers clicked. The maths takes milliseconds, so the steps are slowed down for you to follow, and you can skip them.</p>
              <h2>Ask Google to index your pages</h2>
              <p>When your pages are live, the separate <a href={INDEXING_URL}>Google indexing request</a> sends your sitemap to Google from your own browser with your own key. That page does contact Google, and only when you press the button. Google still decides what to index.</p>
              <h2>Run it yourself</h2>
              <p>The code is open source. To run your own copy, use the Docker image, the Render blueprint, or Vercel with the root directory set to <code>search-lab</code>. Set <code>NEXT_PUBLIC_SITE_URL</code> to your own address. The <a href={REPO}>README</a> has the details.</p>
              <h2>Want real data?</h2>
              <p>Search Lab estimates. <a href="/tools/ranking-intelligence">Ranking Intelligence</a> shows what Google and Bing actually report for your site.</p>
            </div>
          </div>
        </section>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      </main>
      <SiteFooter />
    </>
  );
}
