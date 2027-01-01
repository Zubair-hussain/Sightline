import type { Metadata } from 'next';
import { SiteHeader, SiteFooter } from '@/components/SiteChrome';
import { PageHero } from '@/components/PageHero';
import { blogConfigured, formatDate, getPosts, postPath } from '@/lib/blogger';
import { SITE_URL } from '@/lib/content';
import { jsonLdHtml } from '@/lib/json-ld';
import { OG_IMAGE } from '@/lib/meta';

export const revalidate = 600;

export const metadata: Metadata = {
  title: 'SEO and website performance blog',
  description: 'Guides and news from Sightline: SEO, website performance, accessibility, broken links and launch-day checklists, explained in plain language.',
  alternates: { canonical: '/blogs' },
  openGraph: { type: 'website', url: '/blogs', title: 'Sightline Blog', images: [OG_IMAGE] },
};

export default async function BlogIndex() {
  const posts = await getPosts();
  const jsonLd = {
    '@context': 'https://schema.org', '@type': 'Blog', name: 'Sightline Blog', url: `${SITE_URL}/blogs`,
    blogPost: posts.slice(0, 20).map((p) => ({ '@type': 'BlogPosting', headline: p.title, url: `${SITE_URL}${postPath(p)}`, datePublished: p.published })),
  };
  return (
    <>
      <SiteHeader />
      <main>
        <PageHero icon="pen" eyebrow="Blog" title="Every detail, explained." lead="Notes on SEO, speed, accessibility and launching websites that work." crumbs={[{ label: 'Blog', href: '/blogs' }]} />
        <section className="tile tile-light page-body">
          <div className="inner blog-list">
            {posts.length === 0 ? (
              <p className="lead muted blog-empty">{blogConfigured() ? 'No posts yet. Check back soon.' : 'The blog is coming soon.'}</p>
            ) : (
              posts.map((p) => (
                <article className="post-card" key={p.id}>
                  <a href={postPath(p)} className="post-link">
                    {p.image && <img src={p.image} alt={`Cover of the post: ${p.title}`} loading="lazy" decoding="async" />}
                    <div className="post-body">
                      <p className="post-meta"><time dateTime={p.published}>{formatDate(p.published)}</time>{p.labels.length > 0 && <> · {p.labels.slice(0, 2).join(', ')}</>}</p>
                      <h2 className="post-title">{p.title}</h2>
                      <p className="post-excerpt">{p.excerpt}</p>
                    </div>
                  </a>
                </article>
              ))
            )}
          </div>
        </section>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdHtml(jsonLd) }} />
      </main>
      <SiteFooter />
    </>
  );
}
