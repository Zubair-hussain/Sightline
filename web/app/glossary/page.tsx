import type { Metadata } from 'next';
import { SiteHeader, SiteFooter } from '@/components/SiteChrome';
import { SEO_TERMS, type SeoStatus, type SeoTerm } from '@/lib/seo-terms';
import { SITE_URL } from '@/lib/content';

export const metadata: Metadata = {
  title: 'SEO glossary: 46 kinds of SEO explained',
  description: 'Plain-English meanings of 46 kinds of SEO, from on-page, technical and local to AEO, GEO and LLM SEO, with the check Sightline runs for each and whether it applies to a normal website.',
  keywords: ['SEO glossary', 'types of SEO', 'technical SEO', 'on-page SEO', 'local SEO', 'GEO', 'AEO', 'LLM SEO', 'programmatic SEO', 'what is SEO'],
  alternates: { canonical: '/glossary' },
  openGraph: { type: 'article', url: '/glossary', title: 'SEO glossary: 46 kinds of SEO explained', images: ['/assets/og.png'] },
};
export const dynamic = 'force-static';

interface Group { id: string; title: string; intro: string; numbers: number[] }

const GROUPS: Group[] = [
  { id: 'core', title: 'The core', intro: 'Every site needs these. Together they decide whether a page can be found, understood and trusted.', numbers: [1, 2, 3, 4, 5, 6] },
  { id: 'audience', title: 'Audience and place', intro: 'Who is searching, where they are and how they type or speak. These change which pages you build and how you mark them up.', numbers: [7, 8, 9, 14, 15] },
  { id: 'site-type', title: 'Kind of site', intro: 'A shop, a newsroom and a B2B vendor each face different rules. Apply the ones that match what you publish.', numbers: [10, 11, 12, 13, 16, 17] },
  { id: 'formats', title: 'Result formats', intro: 'Search no longer returns ten blue links only. These cover the boxes, answers and feeds that sit around them.', numbers: [18, 19, 46] },
  { id: 'tactics', title: 'Tactics and risk', intro: 'How you earn rankings matters. Some tactics are safe, some are risky and some are attacks you need to defend against.', numbers: [20, 21, 22, 23, 24, 25, 26, 27] },
  { id: 'platforms', title: 'Platforms and marketplaces', intro: 'Each platform has its own ranking system. They matter when your audience lives there.', numbers: [28, 29, 30, 31, 32, 33, 34, 35, 36, 37, 38, 39] },
  { id: 'ai', title: 'AI and answer engines', intro: 'Assistants now answer questions directly and cite a handful of sources. These cover being one of them.', numbers: [40, 41, 42, 43, 44, 45] },
];

const STATUS_LABEL: Record<SeoStatus, string> = {
  APPLY: 'Applies to most sites',
  CONDITIONAL: 'Only in some cases',
  'DEFENSIVE ONLY': 'Defend, do not practise',
  'NOT APPLICABLE': 'Not for this site',
};
const slug = (t: SeoTerm) => `${t.n}-${t.term.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}`;

export default function Glossary() {
  const byNumber = new Map(SEO_TERMS.map((t) => [t.n, t]));
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'DefinedTermSet',
    name: 'Sightline SEO glossary',
    url: `${SITE_URL}/glossary`,
    description: 'Plain-English meanings of 46 kinds of SEO and how Sightline checks each one.',
    hasDefinedTerm: SEO_TERMS.map((t) => ({ '@type': 'DefinedTerm', name: t.term, description: t.meaning, url: `${SITE_URL}/glossary#${slug(t)}`, inDefinedTermSet: `${SITE_URL}/glossary` })),
  };
  const crumbs = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Sightline', item: SITE_URL },
      { '@type': 'ListItem', position: 2, name: 'SEO glossary', item: `${SITE_URL}/glossary` },
    ],
  };
  return (
    <>
      <SiteHeader />
      <main>
        <section className="tile tile-parchment blog-hero">
          <div className="inner narrow">
            <p className="eyebrow">Sightline · SEO glossary</p>
            <h1 className="display-lg">46 kinds of SEO, explained.</h1>
            <p className="lead">What each one means, how Sightline checks it, and whether it is worth your time. Jump to a group, or read straight through.</p>
            <nav className="gl-jump" aria-label="Glossary groups">
              {GROUPS.map((g) => <a key={g.id} href={`#${g.id}`}>{g.title}</a>)}
            </nav>
          </div>
        </section>
        {GROUPS.map((g, gi) => (
          <section key={g.id} id={g.id} className={`tile ${gi % 2 ? 'tile-parchment' : 'tile-light'}`}>
            <div className="inner">
              <h2 className="gl-group">{g.title}</h2>
              <p className="gl-intro">{g.intro}</p>
              <div className="gl-grid">
                {g.numbers.map((n) => byNumber.get(n)).filter((t): t is SeoTerm => !!t).map((t) => (
                  <article key={t.n} id={slug(t)} className="gl-card">
                    <header>
                      <span className="gl-n">{String(t.n).padStart(2, '0')}</span>
                      <span className={`gl-pill ${t.status.toLowerCase().replace(/ /g, '-')}`}>{STATUS_LABEL[t.status]}</span>
                    </header>
                    <h3>{t.term}</h3>
                    <p className="gl-meaning">{t.meaning}</p>
                    {t.note && <p className="gl-note"><strong>What to check:</strong> {t.note}</p>}
                  </article>
                ))}
              </div>
            </div>
          </section>
        ))}
        <section className="tile tile-dark on-dark">
          <div className="inner narrow" style={{ textAlign: 'center' }}>
            <h2 className="display-lg">See which ones your site passes.</h2>
            <p className="lead">Run a free audit. Sightline checks titles, descriptions, Open Graph tags, structured data, links and speed, and gives you a sitemap.xml if you do not have one.</p>
            <p><a className="btn btn-primary" href="/app">Audit a website</a> <a className="btn btn-secondary" href="/guides">Read the guides</a></p>
          </div>
        </section>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(crumbs) }} />
      </main>
      <SiteFooter />
    </>
  );
}
