import type { Doc, Serp } from './types';
import { tokenize } from './bm25';

/** Search results cut long titles and descriptions; these limits are typical, not exact. */
export const TITLE_MAX = 60;
export const SNIPPET_MAX = 155;

function cut(text: string, max: number): { text: string; truncated: boolean } {
  if (text.length <= max) return { text, truncated: false };
  return { text: text.slice(0, max - 1).replace(/\s+\S*$/, '') + '…', truncated: true };
}

/** Pick the part of the page that best matches the query, the way a results page does. */
function bestWindow(source: string, query: string): string {
  const terms = new Set(tokenize(query));
  const sentences = source.split(/(?<=[.!?])\s+/);
  let best = sentences[0] ?? '';
  let bestScore = -1;
  for (const s of sentences) {
    const score = tokenize(s).filter((t) => terms.has(t)).length;
    if (score > bestScore) { best = s; bestScore = score; }
  }
  return best;
}

export function toSerp(doc: Doc, query: string, position: number): Serp {
  const t = cut(doc.title.trim(), TITLE_MAX);
  const source = doc.description.trim() || bestWindow(doc.body, query);
  const s = cut(source, SNIPPET_MAX);
  let host = doc.url;
  try { const u = new URL(doc.url); host = u.host + (u.pathname === '/' ? '' : u.pathname.replace(/\//g, ' › ')); } catch { /* keep raw */ }
  return { doc, position, title: t.text, titleTruncated: t.truncated, displayUrl: host, snippet: s.text, snippetTruncated: s.truncated };
}
