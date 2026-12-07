/**
 * Ranking readiness: Sightline's own estimate of how well a page is set up to rank, built from an
 * audit report. These weights are ours, not Google's or Bing's; no one outside those companies knows
 * their real ranking system. Backlinks and content originality cannot be measured from one audit, so
 * they are left out and the remaining weights are scaled to 100.
 */
export interface ReadinessPart { id: string; label: string; weight: number; score: number | null; basis: string }
export interface Readiness { score: number | null; parts: ReadinessPart[]; notMeasured: { label: string; weight: number }[]; disclaimer: string }

const NOT_MEASURED = [
  { label: 'Backlinks and authority signals', weight: 15 },
  { label: 'Content originality and usefulness', weight: 10 },
];

function ratio(checks: SL.Check[], ids: string[]): number | null {
  const pick = checks.filter((c) => ids.includes(c.id) && c.status !== 'info');
  if (!pick.length) return null;
  return Math.round((pick.reduce((a, c) => a + (c.status === 'pass' ? 1 : c.status === 'warn' ? 0.5 : 0), 0) / pick.length) * 100);
}

export function rankingReadiness(report: SL.Report): Readiness {
  const seo = report.categories.seo;
  const sc = seo?.checks ?? [];
  const lh = report.categories.lighthouse?.data as SL.LighthouseData | undefined;
  const perf = report.categories.performance?.score ?? lh?.scores.performance ?? null;
  const parts: ReadinessPart[] = [
    { id: 'content', label: 'Content relevance and search intent', weight: 25, score: ratio(sc, ['seo.title', 'seo.description', 'seo.h1', 'seo.headings', 'seo.content']), basis: 'Title, description, headings and content depth (a proxy: relevance to a query needs the keyword data)' },
    { id: 'technical', label: 'Technical SEO', weight: 20, score: seo?.score ?? null, basis: 'The SEO audit score' },
    { id: 'crawl', label: 'Crawlability and indexing', weight: 15, score: ratio(sc, ['seo.indexable', 'seo.robots-block', 'seo.canonical', 'seo.lang']) ?? null, basis: 'Indexable, allowed by robots.txt, canonical and language' },
    { id: 'speed', label: 'Performance and mobile experience', weight: 10, score: typeof perf === 'number' ? perf : (report.categories.mobile?.score ?? null), basis: 'Performance score (or the mobile audit)' },
    { id: 'schema', label: 'Structured data', weight: 5, score: ratio(sc, ['seo.schema']), basis: 'Valid JSON-LD present' },
  ];
  const used = parts.filter((p) => p.score !== null);
  const total = used.reduce((a, p) => a + p.weight, 0);
  const score = total ? Math.round(used.reduce((a, p) => a + p.weight * (p.score as number), 0) / total) : null;
  return {
    score, parts, notMeasured: NOT_MEASURED,
    disclaimer: 'An estimate from Sightline\u2019s own weights, not Google\u2019s or Bing\u2019s ranking system. It says how well the page is set up, not where it will rank.',
  };
}
