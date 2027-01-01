/**
 * Decides who may use the API. Runs in front of every API route on every address of this Worker.
 *  - Our own pages: the browser says so, and it carries the pass that our pages hand out.
 *  - Our own apps, for one address only (OWN_APPS): they need the same pass.
 *  - Our own scripts and servers: a request signed with IMAM_KEY. This is the only way in on the backend subdomains.
 * Everyone else gets 401 before a replica is touched. Visitors never see any of this.
 */
import { bodyHash, checkRequest, fromOwnPage, hasPass, IMAM_HEADER, passCookie } from './imam.ts';
import { boundedBody } from './router.mjs';

export interface LockEnv { ORIGIN_SECRET?: string; IMAM_KEY?: string }

/** Pages Google opens or sends visitors back to: a cookie limited to our site is not sent then. The sign-in checks its own state. */
const SIGN_IN = new Set(['/api/intelligence/gsc/login', '/api/intelligence/gsc/callback']);
/**
 * The desktop app and the package are not a browser, and a secret inside a public app would not stay secret. They fetch a pass
 * from a page first and may use only these addresses, which are off by default and have a strict limit per person and per month
 * on the server. Other websites cannot use this: a browser asks before it sends the extra header, and that is refused.
 */
const OWN_APPS = new Set(['/api/og-image']);
const APP_HEADER = /^(mac|linux|package)\/\d+\.\d+\.\d+$/;
const MAX_BODY = 4_000_000;

const refuse = (error: string, status = 401, headers: Record<string, string> = {}) =>
  Response.json({ error }, { status, headers: { 'cache-control': 'no-store', ...headers } });

/** The request to pass on, or the refusal to answer with. */
export async function unlock(request: Request, url: URL, env: LockEnv, subdomain: boolean): Promise<Request | Response> {
  if (request.headers.has(IMAM_HEADER)) {
    const signed = await checkRequest(env.IMAM_KEY, request.headers.get(IMAM_HEADER), { method: request.method, path: url.pathname, ip: '' });
    if (!signed) return refuse('Unauthorized');
    let body: Uint8Array;
    try { body = await boundedBody(request, MAX_BODY); } catch { return refuse('Request too large', 413); }
    if (await bodyHash(body) !== signed) return refuse('Unauthorized');
    return request.method === 'GET' || request.method === 'HEAD' ? request : new Request(request.url, { method: request.method, headers: request.headers, body: body.byteLength ? new Uint8Array(body) : undefined });
  }
  if (subdomain) return refuse('Unauthorized');
  // Without the key no replica accepts a request either; the router explains that.
  if (!env.ORIGIN_SECRET || (request.method === 'GET' && SIGN_IN.has(url.pathname))) return request;
  const ownApp = OWN_APPS.has(url.pathname) && !request.headers.has('origin') && !request.headers.has('sec-fetch-site') && APP_HEADER.test(request.headers.get('x-sightline-app') ?? '');
  if (!ownApp && !fromOwnPage(request.headers, url.origin)) return refuse('Unauthorized');
  // The first thing a page asks for. It gives nothing away and brings a fresh pass.
  if (request.method === 'GET' && url.pathname === '/api/config') return request;
  if (await hasPass(env.ORIGIN_SECRET, request.headers.get('cookie'))) return request;
  // A page left open for more than a day. The new pass comes with this answer, so a second try works.
  return refuse('This page was open for a long time. Please try again.', 401, { 'set-cookie': await passCookie(env.ORIGIN_SECRET) });
}

/** Pages and /api/config hand out the pass; files, scripts and API answers do not. */
export async function withPass(request: Request, url: URL, env: LockEnv, response: Response): Promise<Response> {
  const page = !/\.[a-z0-9]+$/i.test(url.pathname) && !url.pathname.startsWith('/api/') && url.pathname !== '/healthz' && !url.pathname.startsWith('/download/');
  if (!env.ORIGIN_SECRET || request.method !== 'GET' || response.status >= 400 || !(page || url.pathname === '/api/config')) return response;
  response.headers.append('set-cookie', await passCookie(env.ORIGIN_SECRET));
  return response;
}
