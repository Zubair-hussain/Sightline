import { buildIndex, search } from './bm25';
import { clickability } from './clickability';
import { toSerp } from './snippet';
import type { Doc } from './types';

/** Typical click-through rate by position on a results page (published industry averages; rounded). */
export const CTR_CURVE = [0.28, 0.15, 0.10, 0.07, 0.05, 0.04, 0.03, 0.025, 0.02, 0.018];

export interface Persona { name: string; share: number; depth: number; pickiness: number }

/** Simulated searchers. depth = how many results they look at; pickiness = how much the look of a result matters. */
export const PERSONAS: Persona[] = [
  { name: 'Quick skimmer', share: 0.4, depth: 3, pickiness: 0.6 },
  { name: 'Careful reader', share: 0.4, depth: 7, pickiness: 1.3 },
  { name: 'Thorough researcher', share: 0.2, depth: 10, pickiness: 1.0 },
];

export interface PageStats { id: string; url: string; title: string; impressions: number; clicks: number; ctr: number; avgPosition: number | null; positions: number[] }
export interface QueryStats { query: string; searches: number; results: number; clicks: number }
export interface SimResult { seed: number; searches: number; pages: PageStats[]; queries: QueryStats[] }

/** Small seeded random generator, so the same inputs always give the same simulated numbers. */
export function rng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function simulate(docs: Doc[], queries: string[], searchesPerQuery: number, seed = 1): SimResult {
  const index = buildIndex(docs);
  const rand = rng(seed);
  const stats = new Map<string, { imp: number; clk: number; posSum: number }>();
  docs.forEach((d) => stats.set(d.id, { imp: 0, clk: 0, posSum: 0 }));
  const queryStats: QueryStats[] = [];
  for (const q of queries) {
    const hits = search(index, q, CTR_CURVE.length);
    const stat: QueryStats = { query: q, searches: searchesPerQuery, results: hits.length, clicks: 0 };
    queryStats.push(stat);
    const serps = hits.map((h) => toSerp(h.doc, q, h.position));
    const look = serps.map((s) => clickability(s, q).score);
    for (let n = 0; n < searchesPerQuery; n++) {
      let r = rand();
      const persona = PERSONAS.find((p) => (r -= p.share) < 0) ?? PERSONAS[PERSONAS.length - 1];
      for (let i = 0; i < serps.length && i < persona.depth; i++) {
        const st = stats.get(serps[i].doc.id)!;
        st.imp++; st.posSum += i + 1;
        const appeal = 1 + (look[i] - 1) * persona.pickiness;
        if (rand() < Math.min(0.95, CTR_CURVE[i] * appeal)) { st.clk++; stat.clicks++; }
      }
    }
  }
  const pages = docs.map((d) => {
    const s = stats.get(d.id)!;
    return { id: d.id, url: d.url, title: d.title, impressions: s.imp, clicks: s.clk, ctr: s.imp ? s.clk / s.imp : 0, avgPosition: s.imp ? s.posSum / s.imp : null, positions: [] };
  }).sort((a, b) => b.clicks - a.clicks || b.impressions - a.impressions);
  return { seed, searches: queries.length * searchesPerQuery, pages, queries: queryStats };
}

export function expectedCtr(position: number): number {
  const i = Math.min(CTR_CURVE.length, Math.max(1, Math.round(position))) - 1;
  return CTR_CURVE[i];
}
