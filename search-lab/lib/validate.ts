import { SAMPLE_DOCS } from './corpus';
import type { Doc } from './types';

export const LIMITS = { pages: 40, queries: 20, searches: 5000, text: 20000, field: 300 };

const str = (v: unknown, max: number) => (typeof v === 'string' ? v.slice(0, max) : '');

/** Accepts untrusted JSON from the browser and returns safe, bounded values. */
export function parseInput(raw: unknown): { docs: Doc[]; queries: string[]; searches: number; seed: number } | { error: string } {
  const r = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  let docs: Doc[] = SAMPLE_DOCS;
  if (Array.isArray(r.pages) && r.pages.length) {
    if (r.pages.length > LIMITS.pages) return { error: `At most ${LIMITS.pages} pages.` };
    docs = r.pages.map((p, i) => {
      const o = (p && typeof p === 'object' ? p : {}) as Record<string, unknown>;
      return { id: str(o.id, 60) || `page-${i + 1}`, url: str(o.url, LIMITS.field) || `https://example.com/page-${i + 1}`, title: str(o.title, LIMITS.field), description: str(o.description, LIMITS.field), body: str(o.body, LIMITS.text) };
    }).filter((d) => d.title || d.body);
    if (!docs.length) return { error: 'Add at least one page with a title or text.' };
  }
  const queries = (Array.isArray(r.queries) ? r.queries : []).map((q) => str(q, 120).trim()).filter(Boolean).slice(0, LIMITS.queries);
  if (!queries.length) return { error: 'Add at least one search.' };
  const searches = Math.min(LIMITS.searches, Math.max(1, Math.floor(Number(r.searches) || 200)));
  const seed = Math.floor(Number(r.seed) || 1);
  return { docs, queries, searches, seed };
}
