import { bingQueries } from '@engine/intelligence';
import { json, readJson } from '@/lib/server';
import { failure, ownerOnly } from '@/lib/intelligence';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/** POST { siteUrl } (owner only) -> top Bing search queries for a site verified in the owner's Bing Webmaster account. */
export async function POST(req: Request): Promise<Response> {
  const denied = ownerOnly(req); if (denied) return denied;
  const key = process.env.BING_WEBMASTER_API_KEY;
  if (!key) return json({ error: 'BING_WEBMASTER_API_KEY is not set.' }, 503);
  let body: { siteUrl?: string };
  try { body = await readJson(req, 2_000); } catch { return json({ error: 'Invalid JSON' }, 400); }
  try { return json({ queries: await bingQueries(new URL(String(body.siteUrl ?? '')).href, key) }); } catch (e) { return failure(e); }
}
