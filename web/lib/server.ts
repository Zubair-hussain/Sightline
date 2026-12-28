import 'server-only';
import { installPublicGuard, createRateLimiter, DOWNLOADS } from '@engine/public-guard';
import { guardedFetch } from '@/lib/guarded-fetch';
import { bodyHash, IMAM_HEADER, signedBody } from '@/lib/imam';

// Every outgoing request made by the engine in this server is checked against private/internal addresses.
installPublicGuard(guardedFetch);

export { DOWNLOADS };
export const RATE_PER_HOUR = Number(process.env.SIGHTLINE_RATE_PER_HOUR || 20);
export const MAX_CONCURRENT = Number(process.env.SIGHTLINE_MAX_CONCURRENT || 3);
export const RELEASES_URL = (process.env.SIGHTLINE_RELEASES_URL || 'https://github.com/Zubair-hussain/Sightline/releases/latest/download').replace(/\/$/, '');
/** Limits for the public server: kept small so an audit finishes within serverless time limits. */
export const WEB_LIMITS = { maxPages: Number(process.env.SIGHTLINE_MAX_PAGES || 6), maxLinks: Number(process.env.SIGHTLINE_MAX_LINKS || 60) };

export const allowed = createRateLimiter(RATE_PER_HOUR);

let running = 0;
export const slots = {
  take(): boolean { if (running >= MAX_CONCURRENT) return false; running++; return true; },
  release(): void { running = Math.max(0, running - 1); },
};

/** Client IP: trusted proxy headers on Vercel or when SIGHTLINE_TRUST_PROXY is set. */
export function clientIp(req: Request): string {
  // With a key set, middleware.ts has already refused everything that did not come from our router.
  if (process.env.SIGHTLINE_ORIGIN_SECRET) {
    return req.headers.get('x-sightline-client-ip') || 'router';
  }
  const trust = Boolean(process.env.VERCEL || process.env.SIGHTLINE_TRUST_PROXY);
  // Without a trusted proxy anyone can send these headers, and a new made-up address would mean a new allowance.
  if (!trust) return 'local';
  return (req.headers.get('x-forwarded-for') || '').split(',')[0].trim() || req.headers.get('x-real-ip') || 'local';
}

export function json(data: unknown, status = 200): Response {
  return Response.json(data, { status, headers: { 'cache-control': 'no-store' } });
}

export async function readJson<T>(req: Request, limitBytes: number): Promise<T> {
  // A form on another website can only send text/plain or form data, so asking for JSON keeps such posts out.
  if (!/^application\/json\b/i.test(req.headers.get('content-type') || '')) throw new Error('Send application/json');
  if (Number(req.headers.get('content-length') || 0) > limitBytes || !req.body) throw new Error('Request too large or empty');
  const chunks: Uint8Array[] = [];
  let size = 0;
  for await (const chunk of req.body as unknown as AsyncIterable<Uint8Array>) {
    size += chunk.byteLength;
    if (size > limitBytes) throw new Error('Request too large');
    chunks.push(chunk);
  }
  const body = Buffer.concat(chunks);
  // The signature covers the body too, so a changed body is refused.
  const signed = process.env.SIGHTLINE_ORIGIN_SECRET ? signedBody(req.headers.get(IMAM_HEADER)) : null;
  if (signed && signed !== await bodyHash(body)) throw new Error('The request was changed on the way');
  return JSON.parse(body.toString('utf8')) as T;
}
