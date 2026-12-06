import type { Doc, Hit } from './types';

const STOP = new Set('a an and are as at be but by for from has have how i in is it its of on or that the this to was what when where which who why will with you your'.split(' '));
const K1 = 1.2;
const B = 0.75;
/** Field weights: a word in the title counts three times, in the description twice, in the body once. */
const W_TITLE = 3;
const W_DESC = 2;

export function tokenize(text: string): string[] {
  return (text.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').match(/[a-z0-9]+/g) ?? [])
    .filter((t) => t.length > 1 && !STOP.has(t))
    .map(stem);
}

/** Very small suffix stemmer so "audits", "auditing" and "audited" meet in the middle. */
function stem(w: string): string {
  if (w.length > 5 && w.endsWith('ing')) return w.slice(0, -3);
  if (w.length > 4 && w.endsWith('ed')) return w.slice(0, -2);
  if (w.length > 4 && w.endsWith('es')) return w.slice(0, -2);
  if (w.length > 3 && w.endsWith('s') && !w.endsWith('ss')) return w.slice(0, -1);
  return w;
}

export interface Index { docs: Doc[]; tf: Map<string, number>[]; len: number[]; df: Map<string, number>; avg: number }

export function buildIndex(docs: Doc[]): Index {
  const tf: Map<string, number>[] = [];
  const len: number[] = [];
  const df = new Map<string, number>();
  for (const d of docs) {
    const counts = new Map<string, number>();
    const add = (text: string, weight: number) => {
      for (const t of tokenize(text)) counts.set(t, (counts.get(t) ?? 0) + weight);
    };
    add(d.title, W_TITLE); add(d.description, W_DESC); add(d.body, 1);
    tf.push(counts);
    len.push([...counts.values()].reduce((a, b) => a + b, 0));
    for (const t of counts.keys()) df.set(t, (df.get(t) ?? 0) + 1);
  }
  return { docs, tf, len, df, avg: len.reduce((a, b) => a + b, 0) / Math.max(1, docs.length) };
}

/** BM25 ranking. Pages that match no query word are not returned at all. */
export function search(index: Index, query: string, limit = 10): Hit[] {
  const terms = [...new Set(tokenize(query))];
  const n = index.docs.length;
  const hits: Hit[] = [];
  index.docs.forEach((doc, i) => {
    let score = 0;
    const matched: string[] = [];
    for (const t of terms) {
      const f = index.tf[i].get(t) ?? 0;
      if (!f) continue;
      const df = index.df.get(t) ?? 0;
      const idf = Math.log(1 + (n - df + 0.5) / (df + 0.5));
      score += idf * ((f * (K1 + 1)) / (f + K1 * (1 - B + B * (index.len[i] / (index.avg || 1)))));
      matched.push(t);
    }
    if (score > 0) hits.push({ doc, score, matched, position: 0 });
  });
  hits.sort((a, b) => b.score - a.score || a.doc.id.localeCompare(b.doc.id));
  return hits.slice(0, limit).map((h, i) => ({ ...h, position: i + 1 }));
}
