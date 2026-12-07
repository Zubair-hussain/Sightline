import { gsc } from '@engine/intelligence';
import { allowed, clientIp, json, readJson } from '@/lib/server';
import { failure } from '@/lib/intelligence';
import { tokenFrom } from '@/lib/gsc-session';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/** POST { siteUrl, dimension?: 'query'|'page', days? } -> top queries or pages with clicks, impressions, CTR and position. */
export async function POST(req: Request): Promise<Response> {
  if (!allowed(clientIp(req))) return json({ error: 'Rate limit reached. Try again later.' }, 429);
  const token = tokenFrom(req);
  if (!token) return json({ error: 'Connect Google Search Console first.' }, 401);
  let body: { siteUrl?: string; dimension?: string; days?: number };
  try { body = await readJson(req, 2_000); } catch { return json({ error: 'Invalid JSON' }, 400); }
  if (!body.siteUrl || typeof body.siteUrl !== 'string') return json({ error: 'siteUrl is required.' }, 400);
  try { return json({ rows: await gsc.performance(token, body.siteUrl, body.dimension === 'page' ? 'page' : 'query', Number(body.days) || 28) }); } catch (e) { return failure(e); }
}
