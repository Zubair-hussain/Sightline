import { IntegrationError, timedFetch, type Fetch } from './fetcher';

export type SerpProvider = 'google-cse' | 'serpapi' | 'brave';
export interface SerpResult { position: number; title: string; url: string; description: string }
export interface SerpEnv { GOOGLE_CSE_API_KEY?: string; GOOGLE_CSE_ID?: string; SERPAPI_KEY?: string; BRAVE_SEARCH_API_KEY?: string }

const ENTITIES: Record<string, string> = { amp: '&', quot: '"', apos: "'", '#39': "'", nbsp: ' ' };

/** Plain text from a provider snippet: entities decoded in one pass, then every tag and stray angle bracket removed. */
export function strip(value: unknown): string {
  let s = String(value ?? '').replace(/&(amp|quot|apos|#39|nbsp);/g, (_, e: string) => ENTITIES[e]);
  for (let prev = ''; prev !== s;) { prev = s; s = s.replace(/<[^<>]*>/g, ''); }
  return s.replace(/[<>]/g, '').replace(/\s+/g, ' ').trim();
}

/** Providers whose keys are set, best first: Google's official Programmable Search, then SerpAPI, then Brave. */
export function configuredProviders(env: SerpEnv): SerpProvider[] {
  const out: SerpProvider[] = [];
  if (env.GOOGLE_CSE_API_KEY && env.GOOGLE_CSE_ID) out.push('google-cse');
  if (env.SERPAPI_KEY) out.push('serpapi');
  if (env.BRAVE_SEARCH_API_KEY) out.push('brave');
  return out;
}

export function pickProvider(env: SerpEnv): SerpProvider | null {
  return configuredProviders(env)[0] ?? null;
}

async function getJson(f: Fetch, url: string, headers: Record<string, string> = {}): Promise<unknown> {
  const res = await timedFetch(f, url, { headers });
  if (res.status === 401 || res.status === 403) throw new IntegrationError('The search provider refused the API key, or its daily quota is used up.', 403);
  if (res.status === 429) throw new IntegrationError('The search provider rate limit was reached. Try again later.', 429);
  if (!res.ok) throw new IntegrationError(`The search provider answered ${res.status}.`);
  return res.json();
}

/** Real search results (title, link, description) for a query, from the configured provider. */
export async function fetchSerp(query: string, num: number, env: SerpEnv, f: Fetch = fetch as unknown as Fetch): Promise<{ provider: SerpProvider; results: SerpResult[] }> {
  const providers = configuredProviders(env);
  if (!providers.length) throw new IntegrationError('No search API is configured. Set GOOGLE_CSE_API_KEY and GOOGLE_CSE_ID, or SERPAPI_KEY, or BRAVE_SEARCH_API_KEY.', 503);
  // If a provider refuses the key, is out of quota or is down, try the next one that is configured.
  let last: unknown;
  for (const provider of providers) {
    try { return await fetchFrom(provider, query, num, env, f); } catch (e) {
      if (e instanceof IntegrationError && (e.status === 400 || e.status === 503)) throw e;
      last = e;
    }
  }
  throw last;
}

async function fetchFrom(provider: SerpProvider, query: string, num: number, env: SerpEnv, f: Fetch): Promise<{ provider: SerpProvider; results: SerpResult[] }> {
  const n = Math.min(10, Math.max(1, Math.floor(num) || 10));
  const q = query.trim().slice(0, 200);
  if (!q) throw new IntegrationError('Enter a search phrase.', 400);
  if (provider === 'google-cse') {
    const p = new URLSearchParams({ key: env.GOOGLE_CSE_API_KEY!, cx: env.GOOGLE_CSE_ID!, q, num: String(n) });
    const j = (await getJson(f, `https://www.googleapis.com/customsearch/v1?${p}`)) as { items?: { title?: string; link?: string; snippet?: string }[] };
    return { provider, results: (j.items ?? []).map((r, i) => ({ position: i + 1, title: strip(r.title), url: String(r.link ?? ''), description: strip(r.snippet) })) };
  }
  if (provider === 'serpapi') {
    const p = new URLSearchParams({ engine: 'google', q, num: String(n), api_key: env.SERPAPI_KEY! });
    const j = (await getJson(f, `https://serpapi.com/search.json?${p}`)) as { organic_results?: { position?: number; title?: string; link?: string; snippet?: string }[] };
    return { provider, results: (j.organic_results ?? []).slice(0, n).map((r, i) => ({ position: r.position ?? i + 1, title: strip(r.title), url: String(r.link ?? ''), description: strip(r.snippet) })) };
  }
  const p = new URLSearchParams({ q, count: String(n) });
  const j = (await getJson(f, `https://api.search.brave.com/res/v1/web/search?${p}`, { 'x-subscription-token': env.BRAVE_SEARCH_API_KEY!, accept: 'application/json' })) as { web?: { results?: { title?: string; url?: string; description?: string }[] } };
  return { provider, results: (j.web?.results ?? []).slice(0, n).map((r, i) => ({ position: i + 1, title: strip(r.title), url: String(r.url ?? ''), description: strip(r.description) })) };
}

const STOP = new Set('a an and are as at be by for from how in is it of on or the to what with your you vs'.split(' '));
const words = (s: string) => (s.toLowerCase().match(/[a-z0-9]+/g) ?? []).filter((w) => w.length > 2 && !STOP.has(w));
const avg = (xs: number[]) => (xs.length ? Math.round(xs.reduce((a, b) => a + b, 0) / xs.length) : 0);

export interface SerpAnalysis { avgTitleLength: number; avgDescriptionLength: number; truncatedTitles: number; commonTerms: string[]; suggestions: string[] }

/**
 * What the top results have in common, and concrete changes for your own title and description.
 * It describes patterns in what ranks today; it is not a guarantee that copying them will rank.
 */
export function analyzeSerp(results: SerpResult[], mine?: { title?: string; description?: string }): SerpAnalysis {
  const titles = results.map((r) => r.title).filter(Boolean);
  const descs = results.map((r) => r.description).filter(Boolean);
  const counts = new Map<string, number>();
  for (const t of titles) for (const w of new Set(words(t))) counts.set(w, (counts.get(w) ?? 0) + 1);
  const need = Math.max(2, Math.ceil(titles.length / 2));
  const commonTerms = [...counts].filter(([, c]) => c >= need).sort((a, b) => b[1] - a[1]).slice(0, 8).map(([w]) => w);
  const a: SerpAnalysis = { avgTitleLength: avg(titles.map((t) => t.length)), avgDescriptionLength: avg(descs.map((d) => d.length)), truncatedTitles: titles.filter((t) => t.length > 60).length, commonTerms, suggestions: [] };
  if (!results.length) return a;
  if (commonTerms.length) a.suggestions.push(`Most top titles contain: ${commonTerms.join(', ')}. If they describe your page honestly, use them in the title and first paragraph.`);
  if (mine?.title) {
    const have = new Set(words(mine.title));
    const missing = commonTerms.filter((w) => !have.has(w));
    if (missing.length) a.suggestions.push(`Your title does not contain: ${missing.join(', ')}.`);
    if (mine.title.length > 60) a.suggestions.push(`Your title is ${mine.title.length} characters and will be cut off near 60.`);
    else if (a.avgTitleLength && mine.title.length < a.avgTitleLength - 25) a.suggestions.push(`Your title is ${mine.title.length} characters; the top results average ${a.avgTitleLength}. There is room to say more.`);
  }
  if (mine?.description) {
    if (mine.description.length > 160) a.suggestions.push(`Your description is ${mine.description.length} characters and will be cut off near 155 to 160.`);
    else if (a.avgDescriptionLength && mine.description.length < a.avgDescriptionLength - 50) a.suggestions.push(`Your description is ${mine.description.length} characters; the top results average ${a.avgDescriptionLength}.`);
  } else if (mine) a.suggestions.push('Add a meta description: every result you compared has one.');
  if (!a.suggestions.length) a.suggestions.push('Your title and description are in line with the top results.');
  return a;
}
