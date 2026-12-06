import { pageSpeed } from '@engine/intelligence';
import { allowed, clientIp, json, readJson } from '@/lib/server';
import { failure } from '@/lib/intelligence';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export const maxDuration = 60;

/** POST { url, strategy? } -> Google PageSpeed Insights performance score and Core Web Vitals. */
export async function POST(req: Request): Promise<Response> {
  if (!allowed(clientIp(req))) return json({ error: 'Rate limit reached. Try again later.' }, 429);
  let body: { url?: string; strategy?: string };
  try { body = await readJson(req, 2_000); } catch { return json({ error: 'Invalid JSON' }, 400); }
  let url: URL;
  try { url = new URL(String(body.url ?? '')); } catch { return json({ error: 'url must be a full http(s) address.' }, 400); }
  if (!/^https?:$/.test(url.protocol)) return json({ error: 'url must be http or https.' }, 400);
  try { return json(await pageSpeed(url.href, body.strategy === 'desktop' ? 'desktop' : 'mobile', process.env.GOOGLE_PSI_API_KEY)); } catch (e) { return failure(e); }
}
