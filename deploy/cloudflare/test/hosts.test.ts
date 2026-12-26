import { test, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { SERVICES, serviceFor } from '../src/hosts.ts';
import { AuditRouter, rateKey } from '../src/router.mjs';
import worker from '../src/worker.mjs';

const originalFetch = globalThis.fetch;
afterEach(() => { globalThis.fetch = originalFetch; });

type Seen = { url: string; headers: Headers };
/** A Worker with one replica behind it. `reply` stands in for that replica. */
function setup(reply: (url: string, init: RequestInit) => Response | Promise<Response> = () => Response.json({ ok: true }), vars: Record<string, string> = {}) {
  const seen: Seen[] = [];
  globalThis.fetch = (async (url: string | URL, init: RequestInit = {}) => {
    if (String(url).endsWith('/healthz')) return Response.json({ status: 'ok', service: String(url).includes('weekly') ? 'sightline-weekly' : 'sightline-api' });
    seen.push({ url: String(url), headers: new Headers(init.headers) });
    return reply(String(url), init);
  }) as typeof fetch;
  const rows = new Map<string, unknown>();
  const store = { get: async (k: string) => rows.get(k), put: async (k: string, v: unknown) => { rows.set(k, v); } };
  const state = { storage: { ...store, transaction: async (fn: (tx: typeof store) => unknown) => fn(store), getAlarm: async () => 1, setAlarm: async () => undefined } };
  const router = new AuditRouter(state, { BACKENDS: '[{"name":"a","url":"https://a.example","maxInFlight":50}]', ORIGIN_SECRET: 'origin-secret', ...vars });
  const env = {
    CANONICAL_HOST: 'sightaud.com', WEEKLY_ORIGIN: 'https://weekly.example', WEEKLY_ORIGIN_SECRET: 'weekly-secret',
    ROUTER: { idFromName: () => 'id', get: () => router },
    ASSETS: { fetch: async () => new Response('<html>site</html>', { headers: { 'content-type': 'text/html' } }) },
  };
  const call = (url: string, init?: RequestInit) => worker.fetch(new Request(url, init), env, { waitUntil: () => undefined }) as Promise<Response>;
  return { seen, call };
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
  assert.deepEqual(seen.map((s) => [s.headers.get('authorization'), s.headers.get('cookie')]), [['Bearer owner', null], ['Bearer owner', null], ['Bearer owner', 'sl_gsc=1'], [null, null]]);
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
