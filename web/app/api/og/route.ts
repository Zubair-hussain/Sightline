import { analyseOpenGraph } from '@engine/index';
import { allowed, clientIp, json, readJson, slots, RATE_PER_HOUR } from '@/lib/server';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export const maxDuration = 30;

/**
 * POST { url } → { title, description, image, tags, checks, score, snippet }.
 * Free tool: shows how a link to the page looks when shared, and what to fix in its Open Graph and X tags.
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
    const result = await analyseOpenGraph(body.url);
    return json(result);
  } catch (err) {
    return json({ error: (err as Error).message }, 422);
  } finally {
    slots.release();
  }
}
