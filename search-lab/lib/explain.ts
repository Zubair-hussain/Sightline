import { buildIndex, search, tokenize } from './bm25';
import { clickability } from './clickability';
import { expectedCtr, type SimResult } from './simulate';
import { toSerp } from './snippet';
import type { Doc } from './types';

export interface Explanation { id: string; title: string; verdict: 'strong' | 'ok' | 'weak' | 'invisible'; messages: string[] }

/** Plain-language reasons for each page's numbers: why it ranks where it does and why it gets (or misses) clicks. */
export function explain(docs: Doc[], queries: string[], result: SimResult): Explanation[] {
  const index = buildIndex(docs);
  const queryTerms = new Set(queries.flatMap(tokenize));
  return result.pages.map((p) => {
    const doc = docs.find((d) => d.id === p.id)!;
    const messages: string[] = [];
    if (!p.impressions) {
      const known = tokenize(`${doc.title} ${doc.description} ${doc.body}`);
      const overlap = known.filter((t) => queryTerms.has(t));
      messages.push(overlap.length
        ? 'No impressions: it matched some searched words but always ranked below the visitors\u2019 patience. Add the exact words people search to the title and first paragraph.'
        : 'No impressions: none of the searched words appear on this page, so the index never shows it for these searches.');
      return { id: p.id, title: p.title, verdict: 'invisible' as const, messages };
    }
    const pos = p.avgPosition!;
    const expected = expectedCtr(pos);
    let worst: string[] = [];
    for (const q of queries) {
      const hit = search(index, q, 10).find((h) => h.doc.id === doc.id);
      if (!hit) continue;
      const c = clickability(toSerp(doc, q, hit.position), q);
      if (!worst.length || c.reasons.length > worst.length) worst = c.reasons;
    }
    let verdict: Explanation['verdict'] = 'ok';
    if (pos > 5) messages.push(`Average position ${pos.toFixed(1)}: other pages match the searched words better. Put the main words in the title first, then the description.`);
    if (p.ctr < expected * 0.8) { verdict = 'weak'; messages.push(`CTR ${(p.ctr * 100).toFixed(1)}% is below the typical ${(expected * 100).toFixed(1)}% for this position, so the result looks less inviting than its neighbours.`); messages.push(...worst); }
    else if (p.ctr > expected * 1.15) { verdict = 'strong'; messages.push(`CTR ${(p.ctr * 100).toFixed(1)}% beats the typical ${(expected * 100).toFixed(1)}% for position ${pos.toFixed(1)}: the title and description invite the click.`); }
    else messages.push(`CTR ${(p.ctr * 100).toFixed(1)}% is about what position ${pos.toFixed(1)} normally gets.`);
    return { id: p.id, title: p.title, verdict, messages };
  });
}
