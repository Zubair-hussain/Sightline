import type { Metadata } from 'next';
import { SiteHeader, SiteFooter } from '@/components/SiteChrome';
import { GUIDES, guidePath } from '@/lib/guides';
import { SITE_URL } from '@/lib/content';

export const metadata: Metadata = {
  title: 'Guides: sitemap.xml, Open Graph, search ranking, test cases and image SEO',
  description: 'In-depth Sightline guides: how to create a sitemap.xml, Open Graph tags for link previews, how search ranking works, test cases in JSON and an image SEO checklist with C2PA and SynthID.',
  alternates: { canonical: '/guides' },
  openGraph: { type: 'website', url: '/guides', title: 'Sightline Guides', images: ['/assets/og.png'] },
};

export default function GuidesIndex() {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: 'Sightline Guides',
    url: `${SITE_URL}/guides`,
    mainEntity: {
      '@type': 'ItemList',
      itemListElement: GUIDES.map((g, i) => ({ '@type': 'ListItem', position: i + 1, url: `${SITE_URL}${guidePath(g)}`, name: g.title })),
    },
  };
  return (
    <>
      <SiteHeader />
      <main>
        <section className="tile tile-parchment blog-hero">
          <div className="inner narrow">
            <p className="eyebrow">Sightline Guides</p>
            <h1 className="display-lg">How search, sharing and testing work.</h1>
            <p className="lead">Plain-language guides to the ideas behind a site that ranks.</p>
          </div>
        </section>
        <section className="tile tile-light">
          <div className="inner blog-list">
            {GUIDES.map((g) => (
              <article className="post-card" key={g.slug}>
                <a href={guidePath(g)} className="post-link">
                  <div className="post-body">
                    <p className="post-meta">Updated <time dateTime={g.updated}>{g.updated}</time></p>
                    <h2 className="post-title">{g.title}</h2>
                    <p className="post-excerpt">{g.description}</p>
                  </div>
                </a>
              </article>
            ))}
          </div>
        </section>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      </main>
      <SiteFooter />
    </>
  );
}
