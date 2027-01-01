/**
 * /api/weekly/* and /api/og-image belong to the separate weekly-report backend (its own Netlify site and database).
 * The Worker is the only way in: it signs each request with a shared key the backend checks, and the visitor's address,
 * which the backend trusts only because of that key. Anything else is refused here.
 */
import { boundedBody } from './router.mjs';
import { IMAM_HEADER, signRequest } from './imam.ts';

const PICTURE = '/api/og-image';
const ROUTES = new Map([
  ['/api/weekly/subscribe', ['POST']],
  // Share pictures by AI. A change sends the picture along, so its limit is higher.
  [PICTURE, ['GET', 'POST']],
]);

const reply = (body, status, extra = {}) => new Response(JSON.stringify(body), {
  status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store', ...extra },
});

export const isWeekly = (pathname) => pathname.startsWith('/api/weekly/') || pathname === PICTURE;

const originsOf = (env) => String(env.WEEKLY_ORIGIN || '').split(',').map((o) => o.trim()).filter(Boolean);

/** How many weekly backends are ready. Same answer shape as the audit API's /healthz. */
export async function weeklyHealth(env) {
  const origins = originsOf(env);
  const ready = await Promise.all(origins.map(async (origin) => {
    try {
      const res = await fetch(new URL('/healthz', origin), { redirect: 'manual', signal: AbortSignal.timeout(5000) });
      return res.ok && (await res.json()).service === 'sightline-weekly';
    } catch { return false; }
  }));
  const available = ready.filter(Boolean).length;
  return reply({ status: !available ? 'unavailable' : available === origins.length ? 'ok' : 'degraded', available, configured: origins.length }, available ? 200 : 503);
}

export async function weeklyProxy(request, env) {
  const url = new URL(request.url);
  const methods = ROUTES.get(url.pathname);
  if (!methods) return reply({ error: 'Not found' }, 404);
  if (!methods.includes(request.method)) return reply({ error: 'Method not allowed' }, 405, { allow: methods.join(', ') });
  const picture = url.pathname === PICTURE; const what = picture ? 'Pictures by AI' : 'Weekly reports';
  if (!env.WEEKLY_ORIGIN || !env.WEEKLY_ORIGIN_SECRET) return reply({ error: `${what} are not set up yet.` }, 503);

  const origins = originsOf(env);
  const headers = new Headers();
  const type = request.headers.get('content-type');
  if (type) headers.set('content-type', type);
  headers.set('x-sightline-origin-key', env.WEEKLY_ORIGIN_SECRET);
  const ip = request.headers.get('cf-connecting-ip') || 'unknown';
  headers.set('x-sightline-client-ip', ip);

  let body;
  if (request.method === 'POST') {
    if (!/^application\/json\b/i.test(type || '')) return reply({ error: 'Send application/json' }, 415);
    try { body = await boundedBody(request, picture ? 3_000_000 : 4000); }
    catch { return reply({ error: 'Request too large' }, 413); }
  }
  headers.set(IMAM_HEADER, await signRequest(env.WEEKLY_ORIGIN_SECRET, { method: request.method, path: url.pathname, ip, body }));
  // Spread sign-ups across the weekly backends: start at a random one and move to the next when one is
  // down or overloaded (network error, 502, 503, 504). A sign-up is safe to repeat, the backend upserts.
  // A picture costs money and is counted where it is made, so it is asked for only once, and only on Netlify, which has the AI.
  const start = picture ? Math.max(0, origins.findIndex((o) => /\.netlify\.app\/?$/.test(o))) : Math.floor(Math.random() * origins.length); const tries = picture ? 1 : origins.length;
  for (let i = 0; i < tries; i++) {
    const origin = origins[(start + i) % origins.length];
    try {
      const upstream = await fetch(new URL(url.pathname + url.search, origin), { method: request.method, headers, body, redirect: 'manual' });
      if ([502, 503, 504].includes(upstream.status) && i < tries - 1) { await upstream.body?.cancel(); continue; }
      const out = new Headers();
      for (const name of ['content-type', 'location', 'retry-after']) {
        const value = upstream.headers.get(name);
        if (value) out.set(name, value);
      }
      out.set('cache-control', 'no-store');
      return new Response(upstream.body, { status: upstream.status, headers: out });
    } catch { /* try the next backend */ }
  }
  return reply({ error: `${what} are unavailable right now. Please try again later.` }, 502);
}
