import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { SiteHeader, SiteFooter } from '@/components/SiteChrome';
import { GUIDES, getGuide, guidePath, type Block } from '@/lib/guides';
import { SITE_URL } from '@/lib/content';

type Params = { slug: string };

export const dynamicParams = false;

export function generateStaticParams(): Params[] {
  return GUIDES.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const guide = getGuide((await params).slug);
  if (!guide) return { title: 'Guide not found', robots: { index: false } };
  const path = guidePath(guide);
  return {
    title: guide.title,
    description: guide.description,
    keywords: guide.keywords,
    alternates: { canonical: path },
    openGraph: {
      type: 'article', url: path, title: guide.title, description: guide.description,
      publishedTime: guide.published, modifiedTime: guide.updated, authors: ['Zubair Hussain'], tags: guide.keywords,
      images: ['/assets/og.png'],
    },
    twitter: { card: 'summary_large_image', title: guide.title, description: guide.description, images: ['/assets/og.png'] },
  };
}

function renderBlock(block: Block, key: number) {
  if ('p' in block) return <p key={key}>{block.p}</p>;
  if ('ul' in block) return <ul key={key}>{block.ul.map((li, i) => <li key={i}>{li}</li>)}</ul>;
  if ('code' in block) return <pre key={key}><code className={block.lang ? `language-${block.lang}` : undefined}>{block.code}</code></pre>;
  return (
    <table key={key}>
      <thead><tr>{block.table.head.map((h) => <th key={h} scope="col">{h}</th>)}</tr></thead>
      <tbody>{block.table.rows.map((row, i) => <tr key={i}>{row.map((cell, j) => (j === 0 ? <th key={j} scope="row">{cell}</th> : <td key={j}>{cell}</td>))}</tr>)}</tbody>
    </table>
  );
}

export default async function GuidePage({ params }: { params: Promise<Params> }) {
  const guide = getGuide((await params).slug);
  if (!guide) notFound();
  const url = `${SITE_URL}${guidePath(guide)}`;
  const others = GUIDES.filter((g) => g.slug !== guide.slug);
  const jsonLd = [
    {
      '@context': 'https://schema.org', '@type': 'TechArticle', headline: guide.title, description: guide.description,
      datePublished: guide.published, dateModified: guide.updated, inLanguage: 'en',
      author: { '@type': 'Person', name: 'Zubair Hussain', url: 'https://github.com/Zubair-hussain' },
      publisher: { '@type': 'Organization', name: 'Sightline', url: SITE_URL, logo: { '@type': 'ImageObject', url: `${SITE_URL}/assets/icon-180.png` } },
      image: `${SITE_URL}/assets/og.png`, mainEntityOfPage: url, keywords: guide.keywords.join(', '),
    },
    {
      '@context': 'https://schema.org', '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Sightline', item: `${SITE_URL}/` },
        { '@type': 'ListItem', position: 2, name: 'Guides', item: `${SITE_URL}/guides` },
        { '@type': 'ListItem', position: 3, name: guide.short, item: url },
      ],
    },
    {
      '@context': 'https://schema.org', '@type': 'FAQPage',
      mainEntity: guide.faq.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
    },
  ];
  return (
    <>
      <SiteHeader />
      <main>
        <article className="tile tile-light post">
          <div className="inner narrow">
            <nav className="post-back" aria-label="Breadcrumb"><a href="/guides">← All guides</a></nav>
            <p className="post-meta">Updated <time dateTime={guide.updated}>{guide.updated}</time> · Zubair Hussain</p>
            <h1 className="display-lg post-heading">{guide.title}</h1>
            <div className="prose">
              <p className="guide-intro">{guide.intro}</p>
              <nav className="guide-toc" aria-label="On this page">
                <ul>{guide.sections.map((s) => <li key={s.id}><a href={`#${s.id}`}>{s.heading}</a></li>)}</ul>
              </nav>
              {guide.sections.map((s) => (
                <section key={s.id} id={s.id}>
                  <h2>{s.heading}</h2>
                  {s.blocks.map(renderBlock)}
                </section>
              ))}
              <section id="faq">
                <h2>Frequently asked questions</h2>
                {guide.faq.map((f) => (
                  <div key={f.q}>
                    <h3>{f.q}</h3>
                    <p>{f.a}</p>
                  </div>
                ))}
              </section>
              <h2>More guides</h2>
              <ul>{others.map((g) => <li key={g.slug}><a href={guidePath(g)}>{g.title}</a></li>)}</ul>
            </div>
            <div className="post-cta card">
              <h2 className="tagline">Check your own website</h2>
              <p className="caption">Run a free audit: SEO, speed, links, images and security, each with a plain-language fix and a launch test plan.</p>
              <a className="btn btn-primary btn-small" href="/app">Audit a website</a>
            </div>
          </div>
        </article>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      </main>
      <SiteFooter />
    </>
  );
}
