/**
 * /api/weekly/* belongs to the separate weekly-report backend (its own Netlify site and database).
 * The Worker is the only way in: it adds a shared key the backend checks, and the visitor's address,
 * which the backend trusts only because of that key. Anything else is refused here.
 */
const ROUTES = new Map([
  ['/api/weekly/subscribe', ['POST']],
  ['/api/weekly/confirm', ['GET']],
  ['/api/weekly/unsubscribe', ['GET', 'POST']],
]);

const reply = (body, status, extra = {}) => new Response(JSON.stringify(body), {
  status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store', ...extra },
});

export const isWeekly = (pathname) => pathname.startsWith('/api/weekly/');

export async function weeklyProxy(request, env) {
  const url = new URL(request.url);
  const methods = ROUTES.get(url.pathname);
  if (!methods) return reply({ error: 'Not found' }, 404);
  if (!methods.includes(request.method)) return reply({ error: 'Method not allowed' }, 405, { allow: methods.join(', ') });
  if (!env.WEEKLY_ORIGIN || !env.WEEKLY_ORIGIN_SECRET) return reply({ error: 'Weekly reports are not set up yet.' }, 503);

  const target = new URL(url.pathname + url.search, env.WEEKLY_ORIGIN);
  const headers = new Headers();
  const type = request.headers.get('content-type');
  if (type) headers.set('content-type', type);
  headers.set('x-sightline-origin-key', env.WEEKLY_ORIGIN_SECRET);
  headers.set('x-sightline-client-ip', request.headers.get('cf-connecting-ip') || 'unknown');

  let body;
  if (request.method === 'POST') {
    body = await request.text();
    if (body.length > 4000) return reply({ error: 'Request too large' }, 413);
  }
  try {
    // Redirects (confirm sends the visitor back to the site) must reach the browser untouched.
    const upstream = await fetch(target, { method: request.method, headers, body, redirect: 'manual' });
    const out = new Headers();
    for (const name of ['content-type', 'location', 'retry-after']) {
      const value = upstream.headers.get(name);
      if (value) out.set(name, value);
    }
    out.set('cache-control', 'no-store');
    return new Response(upstream.body, { status: upstream.status, headers: out });
  } catch {
    return reply({ error: 'Weekly reports are unavailable right now. Please try again later.' }, 502);
  }
}
