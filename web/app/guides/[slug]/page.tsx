import type { Metadata } from 'next';
import { pageMeta } from '@/lib/meta';
import { notFound } from 'next/navigation';
import { SiteHeader, SiteFooter } from '@/components/SiteChrome';
import { PageHero } from '@/components/PageHero';
import { GUIDES, getGuide, guidePath, type Block } from '@/lib/guides';
import { SITE_URL } from '@/lib/content';

type Params = { slug: string };

export const dynamicParams = false;

export function generateStaticParams(): Params[] {
  return GUIDES.map(({ slug }) => ({ slug }));
}

const GUIDE_META: Record<string, [string, string]> = {
  'how-search-ranking-works': ['How search ranking works: BM25 and re-ranking · Sightline', 'How search engines pick and order results: BM25, re-ranking, and how NDCG, MRR and precision@k measure ranking quality.'],
  'test-case-format': ['How to write test cases: a JSON format · Sightline', 'A practical JSON test case format: id, split, input, expected facts, forbidden patterns and blocker flags, plus edge cases every suite needs.'],
  'image-seo': ['Image SEO checklist: alt text, C2PA, SynthID · Sightline', 'Image SEO in practice: alt text, file names, sizes, lazy loading, aspect ratios, C2PA Content Credentials and SynthID watermarks.'],
  'sitemap-xml': ['How to create a sitemap.xml for a new site · Sightline', 'What a sitemap.xml does, its format and limits, how to build one for a new site, submit it to Google and Bing, and mistakes to avoid.'],
  'open-graph-tags': ['Open Graph tags: fix shared link previews · Sightline', 'The Open Graph and Twitter card tags behind link previews on Facebook, LinkedIn, WhatsApp, Slack and X: sizes, limits, testing and fixes.'],
};

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const guide = getGuide((await params).slug);
  if (!guide) return { title: 'Guide not found', robots: { index: false } };
  const path = guidePath(guide);
  const [mt, md] = GUIDE_META[guide.slug] ?? [guide.title, guide.description];
  const base = pageMeta({ title: mt, description: md, path, type: 'article' });
  return {
    ...base,
    keywords: guide.keywords,
    openGraph: { ...base.openGraph, type: 'article', publishedTime: guide.published, modifiedTime: guide.updated, authors: ['Zubair Hussain'], tags: guide.keywords },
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
        <PageHero icon="book" eyebrow="Guide" title={guide.title} meta={<>Updated <time dateTime={guide.updated}>{guide.updated}</time> · Zubair Hussain</>} crumbs={[{ label: 'Guides', href: '/guides' }, { label: guide.short, href: guidePath(guide) }]} schema={false} />
        <article className="tile tile-parchment post page-body">
          <div className="inner narrow content-card">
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
