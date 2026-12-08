import { analyseSite } from '@engine/index';
import { allowed, clientIp, json, readJson, slots, RATE_PER_HOUR } from '@/lib/server';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export const maxDuration = 60;

/**
 * POST { url } → { origin, platform, behaviours, tree, sitemap, setup, prompt }.
 * Free tool: reads the site's public pages, builds a sitemap.xml and tells the owner how to publish it.
 * Shares the audit rate limit and concurrency slots because it makes the same kind of requests.
 */
export async function POST(req: Request): Promise<Response> {
  if (!allowed(clientIp(req))) return json({ error: `Rate limit: ${RATE_PER_HOUR} runs per hour.` }, 429);
  let body: { url?: string };
  try { body = await readJson(req, 4_000); } catch { return json({ error: 'Invalid JSON' }, 400); }
  if (!body.url || typeof body.url !== 'string' || body.url.length > 300) return json({ error: 'Enter a website address, for example hello.com.' }, 400);
  if (!slots.take()) {
    return Response.json({ error: 'The server is busy. Please try again in a minute.' }, {
      status: 503,
      headers: { 'cache-control': 'no-store', 'retry-after': '5', 'x-sightline-retryable': '1' },
    });
  }
  try {
    const result = await analyseSite(body.url, { maxPages: 25, maxExisting: 500 });
    return json(result);
  } catch (err) {
    return json({ error: (err as Error).message }, 422);
  } finally {
    slots.release();
  }
}
