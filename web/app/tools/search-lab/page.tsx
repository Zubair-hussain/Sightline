import type { Metadata } from 'next';
import { SiteHeader, SiteFooter } from '@/components/SiteChrome';
import { SITE_URL } from '@/lib/content';

export const metadata: Metadata = {
  title: 'Impression check (beta): simulate how a search engine ranks and clicks your pages',
  description: 'Search Lab ranks pages with BM25 and simulates impressions, clicks, CTR and average position for three kinds of searcher. It is a simulation: it never contacts Google or creates traffic.',
  keywords: ['BM25 search simulator', 'search ranking simulator', 'CTR by position', 'SEO simulation', 'average position', 'search engine crawler simulator'],
  alternates: { canonical: '/tools/search-lab' },
  openGraph: { type: 'website', url: '/tools/search-lab', title: 'Sightline Search Lab (beta)', images: ['/assets/og.png'] },
};
export const dynamic = 'force-static';

const TOOL = 'https://sightline-search-lab.vercel.app';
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
        <section className="tile tile-light legal-page">
          <div className="inner narrow">
            <p className="eyebrow">Sightline · Beta · Free</p>
            <h1 className="display-lg">Impression check</h1>
            <p className="lead">Add a few pages and a search phrase, and Search Lab shows how a search engine might rank them, and what would happen next: impressions, clicks, click-through rate and average position, with a plain reason for each page.</p>
            <p><a className="btn btn-primary" href={TOOL} target="_blank" rel="noopener">Open Search Lab</a></p>
            <div className="prose">
              <h2>It is a simulation</h2>
              <p>Search Lab never contacts Google, Google Analytics or Search Console, and it never creates fake traffic anywhere. Nothing is stored: pages you add live only in your browser and in the request.</p>
              <h2>How it works</h2>
              <ul>
                <li><strong>Ranking.</strong> BM25 over the title (weighted three times), the description (twice) and the body, with a small stemmer so &ldquo;audit&rdquo; and &ldquo;audits&rdquo; match.</li>
                <li><strong>Results page.</strong> Titles are cut near 60 characters and snippets near 155, the way a results page shortens them, so you see what a searcher sees.</li>
                <li><strong>Simulated searchers.</strong> Quick skimmers, careful readers and thorough researchers click at published click-through averages by position. Runs are seeded, so the same input gives the same answer.</li>
                <li><strong>46 SEO topics.</strong> The <a href="/glossary">SEO glossary</a> explains each one in plain English.</li>
              </ul>
              <h2>Run it yourself</h2>
              <p>The code is open source. To run your own copy, use the Docker image, the Render blueprint, or Vercel with the root directory set to <code>search-lab</code>. No environment variables are needed. The <a href={REPO}>README</a> has the details.</p>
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
