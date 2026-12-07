import { IntegrationError, timedFetch, type Fetch } from './fetcher';

export interface PsiResult { url: string; strategy: 'mobile' | 'desktop'; performance: number | null; lcpMs: number | null; cls: number | null; inpMs: number | null; fieldCategory: string | null }

/** Google PageSpeed Insights v5. Works without a key at a low quota; a key raises it. */
export async function pageSpeed(url: string, strategy: 'mobile' | 'desktop', key: string | undefined, f: Fetch = fetch as unknown as Fetch): Promise<PsiResult> {
  const q = new URLSearchParams({ url, strategy, category: 'performance' });
  if (key) q.set('key', key);
  const res = await timedFetch(f, `https://www.googleapis.com/pagespeedonline/v5/runPagespeed?${q}`, {}, 60_000);
  if (!res.ok) throw new IntegrationError(`PageSpeed Insights answered ${res.status}.`, res.status === 429 ? 429 : 502);
  const j = (await res.json()) as { lighthouseResult?: { categories?: { performance?: { score?: number } }; audits?: Record<string, { numericValue?: number }> }; loadingExperience?: { overall_category?: string } };
  const audits = j.lighthouseResult?.audits ?? {};
  const score = j.lighthouseResult?.categories?.performance?.score;
  return {
    url, strategy,
    performance: typeof score === 'number' ? Math.round(score * 100) : null,
    lcpMs: audits['largest-contentful-paint']?.numericValue ?? null,
    cls: audits['cumulative-layout-shift']?.numericValue ?? null,
    inpMs: audits['interaction-to-next-paint']?.numericValue ?? null,
    fieldCategory: j.loadingExperience?.overall_category ?? null,
  };
}
