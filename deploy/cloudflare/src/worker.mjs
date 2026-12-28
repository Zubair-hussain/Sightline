import { json } from './router.mjs';
import { isWeekly, weeklyHealth, weeklyProxy } from './weekly.mjs';
import { ICONS, serviceFor } from './hosts.ts';
import { unlock, withPass } from './lock.ts';
export { AuditRouter } from './router.mjs';

const DOWNLOADS = {
  windows: 'Sightline-Setup-x64.exe', mac: 'Sightline-mac-universal.dmg',
  linux: 'Sightline-linux-x86_64.AppImage', 'linux-deb': 'Sightline-linux-amd64.deb', 'linux-rpm': 'Sightline-linux-x86_64.rpm',
};

function router(env) { return env.ROUTER.get(env.ROUTER.idFromName('sightline-audits-v1')); }

/** Scripts are not limited here because AdSense and Tag Manager load them from many hosts; /app has its own strict policy. */
const SITE_CSP = "object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'";

function secure(response, cacheControl) {
  const headers = new Headers(response.headers);
  if (!headers.has('content-security-policy')) headers.set('content-security-policy', SITE_CSP);
  headers.set('x-content-type-options', 'nosniff');
  headers.set('referrer-policy', 'strict-origin-when-cross-origin');
  headers.set('x-frame-options', 'DENY');
  headers.set('permissions-policy', 'camera=(), microphone=(), geolocation=()');
  headers.set('strict-transport-security', 'max-age=31536000; includeSubDomains');
  if (cacheControl) headers.set('cache-control', cacheControl);
  return new Response(response.body, { status: response.status, headers });
}

/**
 * One address per page for search engines: http:// and www. requests for the public domain get a
 * permanent redirect to https://CANONICAL_HOST with the same path and query. Other hosts (workers.dev,
 * local development) are served unchanged. 308 keeps the method and body for non-GET requests.
 */
function canonicalRedirect(request, url, env, service) {
  const host = env.CANONICAL_HOST;
  if (!host || (!service && url.hostname !== host && url.hostname !== `www.${host}`)) return null;
  const wanted = service ? url.hostname : host;
  if (url.protocol === 'https:' && url.hostname === wanted) return null;
  const target = new URL(url);
  target.protocol = 'https:'; target.hostname = wanted; target.port = '';
  return secure(Response.redirect(target.toString(), ['GET', 'HEAD'].includes(request.method) ? 301 : 308), 'public, max-age=86400');
}

/** Whether a release asset exists (GitHub answers 302 to the file, or 404). Cached for 5 minutes. */
async function assetPublished(asset, context) {
  const key = new Request(`https://asset-check.internal/${encodeURIComponent(asset)}`);
  const store = globalThis.caches?.default;
  const cached = store ? await store.match(key).catch(() => undefined) : undefined;
  if (cached) return (await cached.text()) === '1';
  let ok = true;
  try {
    const r = await fetch(asset, { method: 'HEAD', redirect: 'follow' });
    ok = r.status >= 200 && r.status < 400;
  } catch {
    ok = true; // if GitHub cannot be reached, let the browser try the download itself
  }
  if (store) context.waitUntil?.(store.put(key, new Response(ok ? '1' : '0', { headers: { 'cache-control': 'max-age=300' } })).catch(() => undefined));
  return ok;
}

/** A backend's own subdomain: a short description at "/", its health, and its own endpoints. Never the website. */
function serviceGate(service, request, url, env) {
  // Each backend has its own icon, so its browser tab is easy to tell apart.
  if (Object.hasOwn(ICONS, url.pathname) && ['GET', 'HEAD'].includes(request.method)) return env.ASSETS.fetch(new Request(new URL(`/servers/${service.id}${ICONS[url.pathname]}`, url), { method: request.method }));
  if (url.pathname === '/') return json({ service: service.name, endpoints: service.endpoints, health: '/healthz' });
  if (url.pathname === '/healthz') return service.id === 'weekly' ? weeklyHealth(env) : null;
  return service.endpoints.includes(url.pathname) ? null : json({ error: 'Not found' }, 404);
}

export default {
  async fetch(request, env, context) {
    const url = new URL(request.url);
    const service = serviceFor(url.hostname, env.CANONICAL_HOST);
    const redirect = canonicalRedirect(request, url, env, service);
    if (redirect) return redirect;
    if (!service) return withPass(request, url, env, await locked(request, url, env, context, false));
    const response = await serviceGate(service, request, url, env) ?? await locked(request, url, env, context, true);
    const out = secure(response);
    // API addresses do not belong in search results.
    out.headers.set('x-robots-tag', 'noindex');
    return out;
  },
  async scheduled(_event, env, context) {
    // Real HTTP readiness probes also keep primary replicas awake. Standby replicas are not probed here.
    context.waitUntil(router(env).fetch(new Request('https://router.internal/__probe', { method: 'POST' })).then(async (response) => {
      if (!response.ok) console.warn('No healthy audit backends');
      await response.body?.cancel();
    }));
  },
};

/** Every API call passes the lock first; pages, files and /healthz are public. */
async function locked(request, url, env, context, subdomain) {
  if (!url.pathname.startsWith('/api/')) return handle(request, url, env, context);
  const allowed = await unlock(request, url, env, subdomain);
  return allowed instanceof Response ? secure(allowed) : handle(allowed, url, env, context);
}

/** The website and its API on the main domain, workers.dev and local development. */
async function handle(request, url, env, context) {
  if (isWeekly(url.pathname)) return secure(await weeklyProxy(request, env));
  if (url.pathname.startsWith('/api/') || url.pathname === '/healthz') {
    // Only this small, public configuration response is cacheable. Reports and audits never are.
    const cacheable = url.pathname === '/api/config' && request.method === 'GET';
    const key = new Request(`${url.origin}/api/config`);
    if (cacheable) {
      const cached = await caches.default.match(key);
      if (cached) return secure(cached);
    }
    const response = await router(env).fetch(request);
    if (cacheable && response.ok) {
      const cached = secure(response, 'public, max-age=60');
      context.waitUntil(caches.default.put(key, cached.clone()));
      return cached;
    }
    return secure(response);
  }
  if (url.pathname.startsWith('/download/')) {
    if (!['GET', 'HEAD'].includes(request.method)) return secure(json({ error: 'Method not allowed' }, 405, { allow: 'GET, HEAD' }));
    const file = DOWNLOADS[url.pathname.slice('/download/'.length)];
    if (!file) return secure(json({ error: 'Unknown download' }, 404));
    const asset = `https://github.com/Zubair-hussain/Sightline/releases/latest/download/${file}`;
    // Never send visitors to GitHub's 404: when this installer is not published (yet), go back to
    // the download section, which explains that the installers are being prepared.
    if (!(await assetPublished(asset, context))) return secure(Response.redirect(`${url.origin}/?download=unavailable#download`, 302), 'no-store');
    return secure(Response.redirect(asset, 302), 'public, max-age=300');
  }
  if (!['GET', 'HEAD'].includes(request.method)) return secure(json({ error: 'Method not allowed' }, 405, { allow: 'GET, HEAD' }));
  // Serve the shared browser UI at /app without forwarding any frontend traffic to replicas.
  if (url.pathname === '/app') url.pathname = '/app/';
  const response = await env.ASSETS.fetch(new Request(url, request));
  // Built files and fonts have a hash or version in their name.
  const immutable = ['/_next/static/', '/app/assets/fonts/'].some((dir) => url.pathname.startsWith(dir));
  const html = (response.headers.get('content-type') || '').includes('text/html');
  return secure(response, response.ok ? immutable ? 'public, max-age=31536000, immutable' : html || url.pathname.startsWith('/app/') ? 'no-cache' : 'public, max-age=3600' : 'no-store');
}
