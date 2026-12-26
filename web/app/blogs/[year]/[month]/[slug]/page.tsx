import type { Metadata } from 'next';
import { pageMeta } from '@/lib/meta';
import { notFound } from 'next/navigation';
import { SiteHeader, SiteFooter } from '@/components/SiteChrome';
import { PageHero } from '@/components/PageHero';
import { formatDate, getPost, getPosts, postPath } from '@/lib/blogger';
import { SITE_URL } from '@/lib/content';
import { jsonLdHtml } from '@/lib/json-ld';

export const revalidate = 600;
/** Posts published after the last build render on demand where the server supports it (Vercel, Docker). */
export const dynamicParams = true;

type Params = { year: string; month: string; slug: string };

export async function generateStaticParams(): Promise<Params[]> {
  return (await getPosts()).map(({ year, month, slug }) => ({ year, month, slug }));
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { year, month, slug } = await params;
  const post = await getPost(year, month, slug);
  if (!post) return { title: 'Post not found', robots: { index: false } };
  const path = postPath(post);
  const base = pageMeta({ title: post.title, description: post.excerpt, path, type: 'article', image: post.image });
  return {
    ...base,
    openGraph: { ...base.openGraph, type: 'article', publishedTime: post.published, modifiedTime: post.updated, authors: [post.author], tags: post.labels },
  };
}

export default async function BlogPostPage({ params }: { params: Promise<Params> }) {
  const { year, month, slug } = await params;
  const post = await getPost(year, month, slug);
  if (!post) notFound();
  const jsonLd = {
    '@context': 'https://schema.org', '@type': 'BlogPosting', headline: post.title, description: post.excerpt,
    datePublished: post.published, dateModified: post.updated, author: { '@type': 'Person', name: post.author },
    publisher: { '@type': 'Organization', name: 'Sightline', logo: { '@type': 'ImageObject', url: `${SITE_URL}/assets/icon-180.png` } },
    mainEntityOfPage: `${SITE_URL}${postPath(post)}`, ...(post.image ? { image: post.image } : {}), keywords: post.labels.join(', '),
  };
  return (
    <>
      <SiteHeader />
      <main>
        <PageHero eyebrow="Blog" title={post.title} meta={<><time dateTime={post.published}>{formatDate(post.published)}</time> · {post.author}</>} crumbs={[{ label: 'Blog', href: '/blogs' }, { label: post.title, href: postPath(post) }]} />
        <article className="tile tile-parchment post page-body">
          <div className="inner narrow content-card">
            {post.labels.length > 0 && <p className="post-labels">{post.labels.map((l) => <span className="badge" key={l}>{l}</span>)}</p>}
            {/* Post HTML comes from the site owner's Blogger blog and is sanitised in lib/blogger.ts. */}
            <div className="prose" dangerouslySetInnerHTML={{ __html: post.html }} />
            <div className="post-cta card">
              <h2 className="tagline">Check your own website</h2>
              <p className="caption">Run a free audit: SEO, speed, links, security and more, each with a plain-language fix.</p>
              <a className="btn btn-primary btn-small" href="/app">Audit a website</a>
            </div>
          </div>
        </article>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdHtml(jsonLd) }} />
      </main>
      <SiteFooter />
    </>
  );
}
