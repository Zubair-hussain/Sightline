import { IntegrationError, timedFetch, type Fetch } from './fetcher';

export interface BingQuery { query: string; impressions: number; clicks: number; avgPosition: number | null }

/** Bing Webmaster API: top search queries for a site verified in the caller's Bing Webmaster account. */
export async function bingQueries(siteUrl: string, apiKey: string, f: Fetch = fetch as unknown as Fetch): Promise<BingQuery[]> {
  const q = new URLSearchParams({ siteUrl, apikey: apiKey });
  const res = await timedFetch(f, `https://ssl.bing.com/webmaster/api.svc/json/GetQueryStats?${q}`);
  if (res.status === 401 || res.status === 403) throw new IntegrationError('Bing refused the API key, or the site is not verified in Bing Webmaster Tools.', 403);
  if (!res.ok) throw new IntegrationError(`Bing Webmaster answered ${res.status}.`);
  const j = (await res.json()) as { d?: { Query?: string; Impressions?: number; Clicks?: number; AvgImpressionPosition?: number }[] };
  return (j.d ?? []).slice(0, 100).map((r) => ({
    query: String(r.Query ?? ''), impressions: Number(r.Impressions ?? 0), clicks: Number(r.Clicks ?? 0),
    avgPosition: typeof r.AvgImpressionPosition === 'number' && r.AvgImpressionPosition > 0 ? r.AvgImpressionPosition : null,
  })).filter((r) => r.query);
}
