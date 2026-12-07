import { gsc } from '@engine/intelligence';
import { allowed, clientIp, json } from '@/lib/server';
import { failure } from '@/lib/intelligence';
import { tokenFrom } from '@/lib/gsc-session';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/** The sites the signed-in Google user has verified in Search Console. */
export async function GET(req: Request): Promise<Response> {
  if (!allowed(clientIp(req))) return json({ error: 'Rate limit reached. Try again later.' }, 429);
  const token = tokenFrom(req);
  if (!token) return json({ connected: false, sites: [] });
  try { return json({ connected: true, sites: await gsc.listSites(token) }); } catch (e) { return failure(e); }
}
