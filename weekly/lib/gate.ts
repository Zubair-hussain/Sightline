import { timingSafeEqual } from 'node:crypto';

/**
 * The weekly backend is only reachable through sightaud.com (a Cloudflare Worker that adds this header).
 * Anyone calling the netlify.app address directly gets a 404.
 */
export function fromEdge(req: Request, secret: string): boolean {
  const got = req.headers.get('x-sightline-origin-key') ?? '';
  const a = Buffer.from(got); const b = Buffer.from(secret);
  return a.length === b.length && timingSafeEqual(a, b);
}

/** The visitor's address as the Worker saw it. Only trusted because the request already proved it came from the Worker. */
export const clientIp = (req: Request, fallback = 'unknown'): string => req.headers.get('x-sightline-client-ip')?.slice(0, 64) || fallback;
