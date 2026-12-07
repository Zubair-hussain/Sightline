import type { Serp } from './types';
import { tokenize } from './bm25';

export interface Clickability { score: number; reasons: string[] }

/**
 * How inviting a result looks, as a multiplier near 1 (0.5 to 1.5). It is a heuristic built from
 * published title and snippet advice, not a measurement of real people.
 */
export function clickability(s: Serp, query: string): Clickability {
  const terms = new Set(tokenize(query));
  let score = 1;
  const reasons: string[] = [];
  const titleHits = tokenize(s.doc.title).filter((t) => terms.has(t)).length;
  if (terms.size && titleHits === 0) { score -= 0.2; reasons.push('The title does not contain the words people searched for.'); }
  else if (titleHits >= Math.min(2, terms.size)) score += 0.1;
  if (s.titleTruncated) { score -= 0.15; reasons.push(`The title is longer than about 60 characters, so it is cut off ("${s.title}").`); }
  if (s.doc.title.trim().length < 20) { score -= 0.1; reasons.push('The title is very short and says little about the page.'); }
  const desc = s.doc.description.trim();
  if (!desc) { score -= 0.15; reasons.push('There is no meta description, so a random piece of the page is shown instead.'); }
  else if (desc.length < 70) { score -= 0.1; reasons.push('The meta description is short; use around 150 characters to explain the page.'); }
  else if (s.snippetTruncated) { score -= 0.05; reasons.push('The description is longer than about 155 characters and is cut off.'); }
  else score += 0.1;
  const descHits = tokenize(desc).filter((t) => terms.has(t)).length;
  if (desc && terms.size && descHits === 0) { score -= 0.1; reasons.push('The description does not mention the searched words.'); }
  return { score: Math.min(1.5, Math.max(0.5, score)), reasons };
}
