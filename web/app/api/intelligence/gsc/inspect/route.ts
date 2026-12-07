import { gsc } from '@engine/intelligence';
import { allowed, clientIp, json, readJson } from '@/lib/server';
import { failure } from '@/lib/intelligence';
import { tokenFrom } from '@/lib/gsc-session';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/** POST { siteUrl, url } -> Google's index status for one page of a site the user owns. */
export async function POST(req: Request): Promise<Response> {
  if (!allowed(clientIp(req))) return json({ error: 'Rate limit reached. Try again later.' }, 429);
  const token = tokenFrom(req);
  if (!token) return json({ error: 'Connect Google Search Console first.' }, 401);
  let body: { siteUrl?: string; url?: string };
  try { body = await readJson(req, 2_000); } catch { return json({ error: 'Invalid JSON' }, 400); }
  if (!body.siteUrl || !body.url) return json({ error: 'siteUrl and url are required.' }, 400);
  try { return json(await gsc.inspectUrl(token, String(body.siteUrl), new URL(String(body.url)).href)); } catch (e) { return failure(e); }
}
