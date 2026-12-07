import { analyzeSerp, fetchSerp, type SerpEnv, type SerpResult } from '@engine/intelligence';
import { json, readJson } from '@/lib/server';
import { failure, ownerOnly } from '@/lib/intelligence';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

// Search APIs bill or cap by the query, so identical requests within an hour reuse the answer.
const cache = new Map<string, { at: number; value: { provider: string; results: SerpResult[] } }>();
const TTL = 60 * 60 * 1000;

/**
 * POST { query, num?, myTitle?, myDescription? } (owner only)
 * -> the real titles and descriptions of the top results, what they have in common, and what to change.
 */
export async function POST(req: Request): Promise<Response> {
  const denied = ownerOnly(req); if (denied) return denied;
  let body: { query?: string; num?: number; myTitle?: string; myDescription?: string };
  try { body = await readJson(req, 4_000); } catch { return json({ error: 'Invalid JSON' }, 400); }
  const query = String(body.query ?? '').trim().toLowerCase();
  const num = Math.min(10, Math.max(1, Number(body.num) || 10));
  const key = `${query}|${num}`;
  try {
    let hit = cache.get(key);
    if (!hit || Date.now() - hit.at > TTL) {
      hit = { at: Date.now(), value: await fetchSerp(query, num, process.env as SerpEnv) };
      if (cache.size > 200) cache.clear();
      cache.set(key, hit);
    }
    return json({ ...hit.value, analysis: analyzeSerp(hit.value.results, { title: body.myTitle, description: body.myDescription }), cached: hit.at < Date.now() - 1000 });
  } catch (e) { return failure(e); }
}
