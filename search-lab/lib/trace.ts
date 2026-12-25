import { buildIndex, search, tokenize } from './bm25';
import type { Explanation } from './explain';
import type { SimResult } from './simulate';
import { toSerp } from './snippet';
import type { Doc } from './types';

export interface TraceStep { label: string; detail: string }

const count = (n: number, one: string, many = `${one}s`) => `${n.toLocaleString('en-US')} ${n === 1 ? one : many}`;

/** What the simulation did, in order. Every number comes from the run itself; nothing here is made up for show. */
export function buildTrace(docs: Doc[], queries: string[], result: SimResult, explanations: Explanation[]): TraceStep[] {
  const index = buildIndex(docs);
  const words = docs.reduce((n, d) => n + tokenize(`${d.title} ${d.description} ${d.body}`).length, 0);
  const steps: TraceStep[] = [
    { label: docs.length === 1 ? 'Reading your page' : 'Reading the pages', detail: `${count(docs.length, 'page')}, ${count(words, 'useful word')} after dropping common ones like “the”` },
    { label: 'Building the search index', detail: `${count(index.df.size, 'different word')} to look up` },
  ];
  queries.forEach((q, i) => {
    const hits = search(index, q, 10);
    const stats = result.queries[i];
    steps.push({
      label: `Ranking pages for “${q}”`,
      detail: hits.length ? `${count(hits.length, 'page matches', 'pages match')}. First: ${hits[0].doc.title || hits[0].doc.url} (score ${hits[0].score.toFixed(1)})` : 'No page contains these words',
    });
    if (!hits.length) return;
    const cut = hits.map((h) => toSerp(h.doc, q, h.position)).filter((s) => s.titleTruncated || s.snippetTruncated).length;
    steps.push({
      label: `Sending ${count(stats.searches, 'simulated searcher')} to “${q}”`,
      detail: `${count(stats.clicks, 'click')}${cut ? `. ${count(cut, 'result')} cut short for being too long` : ''}`,
    });
  });
  const shown = explanations.filter((e) => e.verdict !== 'invisible').length;
  steps.push({ label: 'Working out why', detail: `${count(shown, 'page')} shown to searchers, ${count(explanations.length - shown, 'page')} never shown` });
  return steps;
}
