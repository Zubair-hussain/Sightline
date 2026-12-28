import { timingSafeEqual } from 'node:crypto';
import { bodyHash, checkRequest, IMAM_HEADER } from './imam.js';

/**
 * The weekly backend is only reachable through sightaud.com (a Cloudflare Worker that signs each request).
 * Anyone calling the netlify.app address directly gets a 404. The plain key is only for a Worker that has not been
 * updated yet. Returns the hash the body must have, '' when there is none to check, or null to refuse.
 */
export async function fromEdge(req: Request, secret: string): Promise<string | null> {
  const header = req.headers.get(IMAM_HEADER);
  if (header) return checkRequest(secret, header, { method: req.method, path: new URL(req.url).pathname, ip: req.headers.get('x-sightline-client-ip') ?? '' });
  const got = req.headers.get('x-sightline-origin-key') ?? '';
  const a = Buffer.from(got); const b = Buffer.from(secret);
  return a.length === b.length && timingSafeEqual(a, b) ? '' : null;
}

export const sameBody = async (text: string, hash: string): Promise<boolean> => !hash || hash === await bodyHash(new TextEncoder().encode(text));

/** The visitor's address as the Worker saw it. Only trusted because the request already proved it came from the Worker. */
export const clientIp = (req: Request, fallback = 'unknown'): string => req.headers.get('x-sightline-client-ip')?.slice(0, 64) || fallback;
