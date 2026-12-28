import { test, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { SERVICES, serviceFor } from '../src/hosts.ts';
import { AuditRouter, rateKey } from '../src/router.mjs';
import worker from '../src/worker.mjs';
import { checkRequest, IMAM_HEADER, passCookie, signRequest } from '../src/imam.ts';

const originalFetch = globalThis.fetch;
afterEach(() => { globalThis.fetch = originalFetch; });

type Seen = { url: string; headers: Headers };
/** A Worker with one replica behind it. `reply` stands in for that replica. */
function setup(reply: (url: string, init: RequestInit) => Response | Promise<Response> = () => Response.json({ ok: true }), vars: Record<string, string> = {}, health: Record<string, number> = {}) {
  const seen: Seen[] = [];
  globalThis.fetch = (async (url: string | URL, init: RequestInit = {}) => {
    if (String(url).endsWith('/healthz')) return Response.json({ status: 'ok', service: String(url).includes('weekly') ? 'sightline-weekly' : 'sightline-api', ...health });
    seen.push({ url: String(url), headers: new Headers(init.headers) });
    return reply(String(url), init);
  }) as typeof fetch;
  const rows = new Map<string, unknown>();
  const store = { get: async (k: string) => rows.get(k), put: async (k: string, v: unknown) => { rows.set(k, v); } };
  const state = { storage: { ...store, transaction: async (fn: (tx: typeof store) => unknown) => fn(store), getAlarm: async () => 1, setAlarm: async () => undefined } };
  const router = new AuditRouter(state, { BACKENDS: '[{"name":"a","url":"https://a.example","maxInFlight":50}]', ORIGIN_SECRET: 'origin-secret', ...vars });
  const env = {
    ORIGIN_SECRET: 'origin-secret', IMAM_KEY: 'owner-key', CANONICAL_HOST: 'sightaud.com', WEEKLY_ORIGIN: 'https://weekly.example', WEEKLY_ORIGIN_SECRET: 'weekly-secret',
    ROUTER: { idFromName: () => 'id', get: () => router },
    ASSETS: { fetch: async (r: Request) => new Response(new URL(r.url).pathname.startsWith('/servers/') ? new URL(r.url).pathname : '<html>site</html>', { headers: { 'content-type': 'text/html' } }) },
  };
  /** Exactly what is given, as a stranger would send it. */
  const raw = (url: string, init?: RequestInit, change: Record<string, string | undefined> = {}) => worker.fetch(new Request(url, init), { ...env, ...change }, { waitUntil: () => undefined }) as Promise<Response>;
  /** The way our own pages (main domain) and our own scripts (subdomains) call the API. */
  const call = async (url: string, init: RequestInit = {}) => {
    const { hostname, pathname } = new URL(url);
    const headers = new Headers(init.headers);
    if (hostname === 'sightaud.com') {
      headers.set('sec-fetch-site', 'same-origin');
      headers.set('cookie', [headers.get('cookie'), (await passCookie('origin-secret')).split(';')[0]].filter(Boolean).join('; '));
    } else headers.set(IMAM_HEADER, await signRequest('owner-key', { method: init.method ?? 'GET', path: pathname, ip: '', body: typeof init.body === 'string' ? new TextEncoder().encode(init.body) : undefined }));
    return raw(url, { ...init, headers });
  };
  return { seen, call, raw };
}
const post = (body = '{}', headers: Record<string, string> = {}): RequestInit => ({ method: 'POST', headers: { 'content-type': 'application/json', 'cf-connecting-ip': '203.0.113.7', ...headers }, body });

test('each subdomain answers its own endpoints and nothing else', async () => {
  const { call } = setup();
  assert.equal((await call('https://server.sightaud.com/api/sitemap', post())).status, 200);
  assert.equal((await call('https://amazon.sightaud.com/api/amazon/listing', post())).status, 200);
  assert.equal((await call('https://intelligence.sightaud.com/api/intelligence/psi', post())).status, 200);
  assert.equal((await call('https://weekly.sightaud.com/api/weekly/subscribe', post())).status, 200);
  for (const [host, path] of [['amazon', '/api/audit'], ['server', '/api/amazon/listing'], ['server', '/api/weekly/subscribe'], ['weekly', '/api/audit'], ['intelligence', '/api/intelligence/gsc/logout'], ['server', '/app'], ['amazon', '/index.html']]) {
    const res = await call(`https://${host}.sightaud.com${path}`, post());
    assert.equal(res.status, 404, `${host}${path}`);
    assert.ok(!(await res.text()).includes('<html'), 'no website pages on an API address');
  }
});

test('a subdomain describes itself, stays out of search results and forces https', async () => {
  const { call } = setup();
  for (const id of Object.keys(SERVICES)) {
    const res = await call(`https://${id}.sightaud.com/`);
    assert.deepEqual((await res.json()).endpoints, SERVICES[id].endpoints);
    assert.equal(res.headers.get('x-robots-tag'), 'noindex');
    assert.equal(res.headers.get('access-control-allow-origin'), null);
    assert.equal((await call(`https://${id}.sightaud.com/healthz`)).status, 200, id);
    const plain = await call(`http://${id}.sightaud.com/healthz`);
    assert.equal(plain.status, 301);
    assert.equal(plain.headers.get('location'), `https://${id}.sightaud.com/healthz`);
  }
});

test('the website, workers.dev and lookalike names are not treated as a backend', () => {
  for (const host of ['sightaud.com', 'www.sightaud.com', 'search-lab.sightaud.com', 'server.workers.dev', 'server.sightaud.com.evil.example', 'x.server.sightaud.com', 'constructor.sightaud.com']) assert.equal(serviceFor(host, 'sightaud.com'), null, host);
  assert.equal(serviceFor('server.sightaud.com', undefined), null);
});

test('every backend subdomain is attached in wrangler.jsonc, together with the website', () => {
  const text = readFileSync(new URL('../wrangler.jsonc', import.meta.url), 'utf8').replace(/^\s*\/\/.*$/gm, '');
  const hosts = (JSON.parse(text).routes as { pattern: string; custom_domain: boolean }[]).map((r) => { assert.equal(r.custom_domain, true); return r.pattern; });
  assert.deepEqual(hosts.sort(), ['sightaud.com', 'www.sightaud.com', ...Object.keys(SERVICES).map((id) => `${id}.sightaud.com`)].sort());
});

test('the website still answers every API on the main domain, with a content policy', async () => {
  const { call } = setup();
  assert.equal((await call('https://sightaud.com/api/sitemap', post())).status, 200);
  const page = await call('https://sightaud.com/');
  assert.match(page.headers.get('content-security-policy')!, /object-src 'none'.*frame-ancestors 'none'/);
});

test("a replica's own stricter content policy is kept", async () => {
  const { call } = setup(() => new Response('<html></html>', { headers: { 'content-type': 'text/html', 'content-security-policy': "default-src 'none'" } }));
  assert.equal((await call('https://sightaud.com/api/report-html', post())).headers.get('content-security-policy'), "default-src 'none'");
});

test('forms posted from another website are refused', async () => {
  const { call, seen } = setup();
  for (const type of ['text/plain', 'application/x-www-form-urlencoded', 'text/plain; application/json']) {
    assert.equal((await call('https://sightaud.com/api/report-html', post('{}', { 'content-type': type }))).status, 415, type);
    assert.equal((await call('https://sightaud.com/api/weekly/subscribe', post('{}', { 'content-type': type }))).status, 415, type);
  }
  assert.equal(seen.length, 0);
  assert.equal((await call('https://sightaud.com/api/intelligence/gsc/logout', { method: 'POST' })).status, 200, 'an empty POST is fine');
});

test('the owner token reaches Amazon and intelligence routes; cookies only reach Google sign-in', async () => {
  const { call, seen } = setup();
  const headers = { authorization: 'Bearer owner', cookie: 'sl_gsc=1' };
  for (const path of ['/api/amazon/listing', '/api/intelligence/serp', '/api/intelligence/gsc/performance', '/api/sitemap']) await call(`https://sightaud.com${path}`, post('{}', headers));
  assert.deepEqual(seen.map((s) => [s.headers.get('authorization'), s.headers.get('cookie')]), [['Bearer owner', null], ['Bearer owner', null], ['Bearer owner', seen[2].headers.get('cookie')], [null, null]]);
  assert.match(seen[2].headers.get('cookie')!, /^sl_gsc=1/);
});

test('starting an Amazon lookup spends the hourly allowance, collecting it does not', async () => {
  const { call } = setup(undefined, { RATE_PER_HOUR: '1', LIGHT_RATE_PER_HOUR: '3' });
  assert.equal((await call('https://amazon.sightaud.com/api/amazon/listing', post())).status, 200);
  assert.equal((await call('https://amazon.sightaud.com/api/amazon/listing', post())).status, 429);
  for (let i = 0; i < 3; i++) assert.equal((await call('https://amazon.sightaud.com/api/amazon/result', post())).status, 200);
  assert.equal((await call('https://amazon.sightaud.com/api/amazon/result', post())).status, 429, 'the wider allowance is still finite');
});

test('addresses in one IPv6 network share an allowance', () => {
  assert.equal(rateKey('2001:db8:1:2::1'), rateKey('2001:db8:1:2:ffff:ffff:ffff:ffff'));
  assert.equal(rateKey('2001:0db8:0001:0002::1'), rateKey('2001:db8:1:2::9'));
  assert.notEqual(rateKey('2001:db8:1:2::1'), rateKey('2001:db8:1:3::1'));
  assert.equal(rateKey('2001:db8::1'), '2001:db8:0:0::/64');
  assert.equal(rateKey('203.0.113.7'), '203.0.113.7');
});

test('tools that answer when finished get longer than an audit stream to start', async () => {
  const slow = (_url: string, init: RequestInit) => new Promise<Response>((resolve, reject) => {
    const timer = setTimeout(() => resolve(Response.json({ ok: true })), 400);
    init.signal!.addEventListener('abort', () => { clearTimeout(timer); reject(new Error('aborted')); });
  });
  const vars = { HEADER_TIMEOUT_MS: '100' };
  assert.equal((await setup(slow, vars).call('https://sightaud.com/api/sitemap', post())).status, 200);
  assert.equal((await setup(slow, vars).call('https://sightaud.com/api/audit', post())).status, 503);
});

test('a stranger gets nothing from any address, and no replica is touched', async () => {
  const { raw, seen } = setup();
  const pass = (await passCookie('origin-secret')).split(';')[0];
  const own = { 'sec-fetch-site': 'same-origin' };
  for (const [what, url, init] of [
    ['a plain script', 'https://sightaud.com/api/audit', post()],
    ['a script that only claims to be our page', 'https://sightaud.com/api/audit', post('{}', own)],
    ['another website with a stolen pass', 'https://sightaud.com/api/audit', post('{}', { 'sec-fetch-site': 'cross-site', cookie: pass })],
    ['a sibling subdomain', 'https://sightaud.com/api/audit', post('{}', { 'sec-fetch-site': 'same-site', cookie: pass })],
    ['a made-up pass', 'https://sightaud.com/api/audit', post('{}', { ...own, cookie: `imam=9999999999.${'a'.repeat(64)}` })],
    ['the old plain key', 'https://sightaud.com/api/audit', post('{}', { 'x-sightline-origin-key': 'origin-secret' })],
    ['the weekly sign-up', 'https://sightaud.com/api/weekly/subscribe', post()],
    ['config from another website', 'https://sightaud.com/api/config', { headers: { 'sec-fetch-site': 'cross-site' } }],
    ['a subdomain without a signature', 'https://server.sightaud.com/api/audit', post()],
    ['a subdomain with a browser pass', 'https://server.sightaud.com/api/audit', post('{}', { ...own, cookie: pass })],
    ['config on a subdomain', 'https://server.sightaud.com/api/config', {}],
    ['weekly on its subdomain', 'https://weekly.sightaud.com/api/weekly/subscribe', post()],
    ['a signature made with the word imam', 'https://server.sightaud.com/api/audit', post('{}', { [IMAM_HEADER]: await signRequest('imam', { method: 'POST', path: '/api/audit', ip: '', body: new TextEncoder().encode('{}') }) })],
    ['a signature for another body', 'https://server.sightaud.com/api/audit', post('{"url":"x"}', { [IMAM_HEADER]: await signRequest('owner-key', { method: 'POST', path: '/api/audit', ip: '', body: new TextEncoder().encode('{}') }) })],
  ] as [string, string, RequestInit][]) assert.equal((await raw(url, init)).status, 401, what);
  assert.equal(seen.length, 0);
});

test('with no IMAM_KEY set the subdomains stay closed and the website keeps working', async () => {
  const { raw } = setup();
  const signed = { [IMAM_HEADER]: await signRequest('', { method: 'POST', path: '/api/audit', ip: '', body: new TextEncoder().encode('{}') }).catch(() => 'imam.1.a.b') };
  assert.equal((await raw('https://server.sightaud.com/api/audit', post('{}', signed), { IMAM_KEY: undefined })).status, 401);
  const cookie = (await passCookie('origin-secret')).split(';')[0];
  assert.equal((await raw('https://sightaud.com/api/audit', post('{}', { 'sec-fetch-site': 'same-origin', cookie }), { IMAM_KEY: undefined })).status, 200);
});

test('a visitor gets a pass from any page, and a page left open too long works on the second try', async () => {
  const { raw } = setup();
  (globalThis as { caches?: unknown }).caches = { default: { match: async () => undefined, put: async () => undefined } };
  const own = { 'sec-fetch-site': 'same-origin' };
  const passFrom = (res: Response) => res.headers.getSetCookie().find((c) => c.startsWith('imam='))?.split(';')[0] ?? '';
  for (const path of ['/', '/app', '/tools/og-checker', '/api/config']) assert.notEqual(passFrom(await raw(`https://sightaud.com${path}`, { headers: own })), '', path);
  for (const path of ['/assets/og.png', '/app/dist/app.js', '/healthz']) assert.equal(passFrom(await raw(`https://sightaud.com${path}`)), '', path);
  const late = await raw('https://sightaud.com/api/audit', post('{}', own));
  assert.equal(late.status, 401);
  assert.match((await late.json()).error, /try again/);
  assert.equal((await raw('https://sightaud.com/api/audit', post('{}', { ...own, cookie: passFrom(late) }))).status, 200);
});

test('Google sign-in still works, where browsers send no pass', async () => {
  const { raw } = setup();
  for (const path of ['login', 'callback?code=1&state=2']) assert.equal((await raw(`https://sightaud.com/api/intelligence/gsc/${path}`, { headers: { 'sec-fetch-site': 'cross-site' } })).status, 200, path);
});

test('what reaches a server is signed for that visitor and body, and carries no key once the server checks signatures', async () => {
  const { call, seen } = setup();
  await call('https://sightaud.com/api/sitemap', post('{"url":"a"}'));
  await call('https://sightaud.com/api/weekly/subscribe', post('{"name":"A"}'));
  for (const [i, key, path] of [[0, 'origin-secret', '/api/sitemap'], [1, 'weekly-secret', '/api/weekly/subscribe']] as const) {
    assert.ok(await checkRequest(key, seen[i].headers.get(IMAM_HEADER), { method: 'POST', path, ip: '203.0.113.7' }), path);
  }
  assert.equal(seen[0].headers.get('x-sightline-origin-key'), 'origin-secret', 'this replica has not been updated yet');
  const updated = setup(undefined, {}, { imam: 1 });
  await updated.call('https://sightaud.com/api/sitemap', post());
  assert.equal(updated.seen[0].headers.get('x-sightline-origin-key'), null);
  assert.ok(![...updated.seen[0].headers.values()].some((v) => v.includes('origin-secret')));
});

test('every backend shows its own icon', async () => {
  const { raw } = setup();
  const icons = new Set<string>();
  for (const id of Object.keys(SERVICES)) for (const path of ['/favicon.ico', '/icon.svg', '/apple-touch-icon.png']) {
    const file = await (await raw(`https://${id}.sightaud.com${path}`)).text();
    assert.ok(existsSync(new URL(`../../../web/public${file}`, import.meta.url)), file);
    icons.add(readFileSync(new URL(`../../../web/public${file}`, import.meta.url)).toString('base64'));
  }
  assert.equal(icons.size, Object.keys(SERVICES).length * 3, 'no two are the same');
});
