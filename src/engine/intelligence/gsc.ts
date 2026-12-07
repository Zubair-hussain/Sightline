import { IntegrationError, timedFetch, type Fetch } from './fetcher';

/** Google Search Console over OAuth: read-only. The user signs in with Google; Sightline never sees their password. */
export const GSC_SCOPE = 'https://www.googleapis.com/auth/webmasters.readonly';

export function authUrl(clientId: string, redirectUri: string, state: string): string {
  const q = new URLSearchParams({ client_id: clientId, redirect_uri: redirectUri, response_type: 'code', scope: GSC_SCOPE, access_type: 'online', include_granted_scopes: 'false', prompt: 'select_account', state });
  return `https://accounts.google.com/o/oauth2/v2/auth?${q}`;
}

export interface Token { accessToken: string; expiresAt: number }

export async function exchangeCode(code: string, clientId: string, clientSecret: string, redirectUri: string, f: Fetch = fetch as unknown as Fetch, now = Date.now()): Promise<Token> {
  const res = await timedFetch(f, 'https://oauth2.googleapis.com/token', {
    method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ code, client_id: clientId, client_secret: clientSecret, redirect_uri: redirectUri, grant_type: 'authorization_code' }).toString(),
  });
  if (!res.ok) throw new IntegrationError('Google did not accept the sign-in. Try connecting again.', 400);
  const j = (await res.json()) as { access_token?: string; expires_in?: number };
  if (!j.access_token) throw new IntegrationError('Google returned no access token.', 502);
  return { accessToken: j.access_token, expiresAt: now + Math.max(60, Number(j.expires_in ?? 3600) - 60) * 1000 };
}

async function call(f: Fetch, token: string, url: string, body?: unknown): Promise<unknown> {
  const res = await timedFetch(f, url, {
    method: body ? 'POST' : 'GET',
    headers: { authorization: `Bearer ${token}`, ...(body ? { 'content-type': 'application/json' } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  });
  if (res.status === 401) throw new IntegrationError('The Google sign-in expired. Connect again.', 401);
  if (res.status === 403) throw new IntegrationError('Google says this account cannot see that site in Search Console.', 403);
  if (!res.ok) throw new IntegrationError(`Search Console answered ${res.status}.`);
  return res.json();
}

export interface GscSite { siteUrl: string; level: string }
export async function listSites(token: string, f: Fetch = fetch as unknown as Fetch): Promise<GscSite[]> {
  const j = (await call(f, token, 'https://www.googleapis.com/webmasters/v3/sites')) as { siteEntry?: { siteUrl: string; permissionLevel: string }[] };
  return (j.siteEntry ?? []).filter((s) => s.permissionLevel !== 'siteUnverifiedUser').map((s) => ({ siteUrl: s.siteUrl, level: s.permissionLevel }));
}

export interface GscRow { key: string; clicks: number; impressions: number; ctr: number; position: number }
const day = (d: Date) => d.toISOString().slice(0, 10);

/** Top queries or pages for a verified site. Search Console data lags by about two days. */
export async function performance(token: string, siteUrl: string, dimension: 'query' | 'page', days: number, f: Fetch = fetch as unknown as Fetch, now = new Date()): Promise<GscRow[]> {
  const end = new Date(now.getTime() - 2 * 86_400_000);
  const start = new Date(end.getTime() - (Math.min(90, Math.max(1, Math.floor(days))) - 1) * 86_400_000);
  const j = (await call(f, token, `https://www.googleapis.com/webmasters/v3/sites/${encodeURIComponent(siteUrl)}/searchAnalytics/query`, {
    startDate: day(start), endDate: day(end), dimensions: [dimension], rowLimit: 100,
  })) as { rows?: { keys: string[]; clicks: number; impressions: number; ctr: number; position: number }[] };
  return (j.rows ?? []).map((r) => ({ key: r.keys[0], clicks: r.clicks, impressions: r.impressions, ctr: r.ctr, position: r.position }));
}

export interface Inspection { verdict: string; coverage: string; lastCrawl: string | null; googleCanonical: string | null; userCanonical: string | null; robots: string | null; indexing: string | null }
export async function inspectUrl(token: string, siteUrl: string, url: string, f: Fetch = fetch as unknown as Fetch): Promise<Inspection> {
  const j = (await call(f, token, 'https://searchconsole.googleapis.com/v1/urlInspection/index:inspect', { inspectionUrl: url, siteUrl })) as {
    inspectionResult?: { indexStatusResult?: { verdict?: string; coverageState?: string; lastCrawlTime?: string; googleCanonical?: string; userCanonical?: string; robotsTxtState?: string; indexingState?: string } };
  };
  const r = j.inspectionResult?.indexStatusResult ?? {};
  return { verdict: r.verdict ?? 'UNKNOWN', coverage: r.coverageState ?? '', lastCrawl: r.lastCrawlTime ?? null, googleCanonical: r.googleCanonical ?? null, userCanonical: r.userCanonical ?? null, robots: r.robotsTxtState ?? null, indexing: r.indexingState ?? null };
}
