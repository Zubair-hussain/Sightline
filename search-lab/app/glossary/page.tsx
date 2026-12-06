import type { Metadata } from 'next';
import { GLOSSARY } from '@/lib/glossary';

export const metadata: Metadata = { title: 'Search terms explained', description: 'Plain meanings of index, query, SERP, impression, CTR, average position, BM25 and more.', alternates: { canonical: '/glossary' } };

export default function Glossary() {
  return (
    <main className="stage"><div className="card wide">
      <p className="eyebrow"><a href="/">Search Lab</a></p>
      <h1>Search terms explained</h1>
      <dl className="gloss">{GLOSSARY.map((g) => (<div key={g.term}><dt>{g.term}</dt><dd>{g.meaning}</dd></div>))}</dl>
    </div></main>
  );
}
