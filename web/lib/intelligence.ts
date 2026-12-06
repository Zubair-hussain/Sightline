import 'server-only';
import { timingSafeEqual } from 'node:crypto';
import { IntegrationError } from '@engine/intelligence';
import { json } from '@/lib/server';

/**
 * Routes that use the site owner's own keys (Bing Webmaster, IndexNow) are off unless
 * INTELLIGENCE_TOKEN is set, and then need "Authorization: Bearer <token>". Otherwise anyone on the
 * internet could read the owner's Bing data or push URLs under the owner's key.
 */
export function ownerOnly(req: Request): Response | null {
  const token = process.env.INTELLIGENCE_TOKEN;
  if (!token) return json({ error: 'This feature is not enabled on this server. Set INTELLIGENCE_TOKEN to turn it on.' }, 403);
  const got = (req.headers.get('authorization') ?? '').replace(/^Bearer\s+/i, '');
  const a = Buffer.from(got); const b = Buffer.from(token);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return json({ error: 'Unauthorized.' }, 401);
  return null;
}

export function failure(e: unknown): Response {
  if (e instanceof IntegrationError) return json({ error: e.message }, e.status);
  return json({ error: 'The request failed.' }, 502);
}
