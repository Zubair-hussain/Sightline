import type { Metadata } from 'next';
import { GLOSSARY } from '@/lib/glossary';
import { SEO_TERMS } from '@/lib/seo-terms';
import { FEEDBACK_URL } from '@/lib/site';

export const metadata: Metadata = { title: 'Search terms explained', description: 'Plain meanings of index, query, SERP, impression, CTR, average position, BM25 and more.', alternates: { canonical: '/glossary' } };

export default function Glossary() {
  return (
    <main className="stage"><div className="card wide">
      <p className="eyebrow"><a href="/">Search Lab</a></p>
      <h1>Search terms explained</h1>
      <p className="sub left">Plain meanings of the words used in Search Lab, then the <a href="#seo-terms">46 SEO topics</a>.</p>
      <dl className="gloss">{GLOSSARY.map((g) => (<div key={g.term}><dt>{g.term}</dt><dd>{g.meaning}</dd></div>))}</dl>
      <h2 id="seo-terms">The 46 SEO topics</h2>
      <p className="sub left">Every kind of SEO Sightline tracks, with what it means for Sightline: <strong>apply</strong> (normal routine), <strong>conditional</strong> (only when its condition is true), <strong>defensive only</strong> (to avoid or defend against) or <strong>not applicable</strong>.</p>
      <dl className="gloss">{SEO_TERMS.map((t) => (
        <div key={t.n} id={`seo-${t.n}`}>
          <dt>{String(t.n).padStart(2, '0')}. {t.term} <span className={`tag ${t.status.toLowerCase().replace(/ /g, '-')}`}>{t.status.toLowerCase()}</span></dt>
          <dd>{t.meaning}{t.note ? <><br /><small>{t.note}</small></> : null}</dd>
        </div>
      ))}</dl>
      <p className="fine">Something wrong or missing? <a href={FEEDBACK_URL}>Give feedback</a>.</p>
    </div></main>
  );
}
