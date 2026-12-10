import type { Metadata } from 'next';
import { pageMeta } from '@/lib/meta';
import { SiteHeader, SiteFooter } from '@/components/SiteChrome';
import { PageHero } from '@/components/PageHero';
import { GUIDES, guidePath } from '@/lib/guides';
import { SITE_URL } from '@/lib/content';
import { Glyph } from '@/components/Visuals';

const GUIDE_ICON: Record<string, string> = { 'how-search-ranking-works': 'chart', 'test-case-format': 'code', 'image-seo': 'eye', 'sitemap-xml': 'sitemap', 'open-graph-tags': 'share' };

export const metadata: Metadata = {
  ...pageMeta({ title: "SEO guides: sitemap, Open Graph, ranking · Sightline", description: "Guides to creating a sitemap.xml, Open Graph link previews, how search ranking works, test cases in JSON and an image SEO checklist.", path: "/guides" }),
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
        <PageHero icon="book" eyebrow="Guides" title="How search, sharing and testing work." lead="Plain-language guides to the ideas behind a site that ranks." crumbs={[{ label: 'Guides', href: '/guides' }]} />
        <section className="tile tile-light page-body">
          <div className="inner guide-grid">
            {GUIDES.map((g) => (
              <article className="post-card guide-card" key={g.slug}>
                <a href={guidePath(g)} className="post-link">
                  <span className="guide-art" aria-hidden="true"><Glyph name={GUIDE_ICON[g.slug] ?? 'book'} size={34} /><em>{g.short}</em></span>
                  <div className="post-body">
                    <p className="post-meta">Guide · updated <time dateTime={g.updated}>{g.updated}</time></p>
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
