import { test, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { weeklyProxy, isWeekly } from '../src/weekly.mjs';

const originalFetch = globalThis.fetch;
let seen;
beforeEach(() => { seen = null; });
afterEach(() => { globalThis.fetch = originalFetch; });

const env = { WEEKLY_ORIGIN: 'https://weekly.example', WEEKLY_ORIGIN_SECRET: 'edge-key' };
const post = (body, path = '/api/weekly/subscribe') => new Request(`https://sightaud.com${path}`, {
  method: 'POST', headers: { 'content-type': 'application/json', 'cf-connecting-ip': '203.0.113.9', 'x-sightline-origin-key': 'forged' }, body,
});

test('only /api/weekly/ paths are claimed', () => {
  assert.equal(isWeekly('/api/weekly/subscribe'), true);
  assert.equal(isWeekly('/api/audit'), false);
});

test('subscribe is forwarded with the edge key and the visitor address, and a forged key is replaced', async () => {
  globalThis.fetch = async (url, init) => { seen = { url: String(url), init }; return Response.json({ ok: true }); };
  const res = await weeklyProxy(post('{"name":"A"}'), env);
  assert.equal(res.status, 200);
  assert.equal(seen.url, 'https://weekly.example/api/weekly/subscribe');
  assert.equal(seen.init.headers.get('x-sightline-origin-key'), 'edge-key');
  assert.equal(seen.init.headers.get('x-sightline-client-ip'), '203.0.113.9');
  assert.equal(new TextDecoder().decode(seen.init.body), '{"name":"A"}');
});

test('wrong methods, unknown paths and oversized bodies never reach the backend', async () => {
  globalThis.fetch = async () => { throw new Error('should not be called'); };
  assert.equal((await weeklyProxy(new Request('https://sightaud.com/api/weekly/subscribe'), env)).status, 405);
  assert.equal((await weeklyProxy(post('{}', '/api/weekly/confirm'), env)).status, 404);
  assert.equal((await weeklyProxy(post('x'.repeat(4001)), env)).status, 413);
});

test('reports not set up when the backend address or key is missing, and 502 when it is down', async () => {
  assert.equal((await weeklyProxy(post('{}'), {})).status, 503);
  globalThis.fetch = async () => { throw new Error('down'); };
  assert.equal((await weeklyProxy(post('{}'), env)).status, 502);
});

test('with several weekly backends, a down or overloaded one is skipped', async () => {
  const two = { ...env, WEEKLY_ORIGIN: 'https://a.example, https://b.example' };
  const hits = [];
  globalThis.fetch = async (url) => {
    hits.push(new URL(String(url)).host);
    return String(url).includes('a.example') ? new Response('{}', { status: 503 }) : Response.json({ ok: true });
  };
  // The proxy starts at a random backend; pin the draws so each one is tried first in turn.
  const random = Math.random;
  const draws = [0, 0.9, 0, 0.9, 0, 0.9];
  Math.random = () => draws.shift() ?? 0;
  try {
    for (let i = 0; i < 6; i++) assert.equal((await weeklyProxy(post('{}'), two)).status, 200);
  } finally {
    Math.random = random;
  }
  assert.ok(hits.includes('a.example') && hits.includes('b.example'), 'both backends receive traffic');
  assert.equal(hits.at(-1), 'b.example');
});

test('when every weekly backend is down the visitor gets a clear 502', async () => {
  globalThis.fetch = async () => { throw new Error('down'); };
  assert.equal((await weeklyProxy(post('{}'), { ...env, WEEKLY_ORIGIN: 'https://a.example,https://b.example' })).status, 502);
});

test('a picture request may carry a picture, and goes to one backend only once', async () => {
  assert.equal(isWeekly('/api/og-image'), true);
  assert.equal(isWeekly('/api/og-images'), false);
  const two = { ...env, WEEKLY_ORIGIN: 'https://a.example, https://b.example' }; const hits = [];
  globalThis.fetch = async (url) => { hits.push(String(url)); return new Response('{}', { status: 503 }); };
  assert.equal((await weeklyProxy(post('x'.repeat(2_000_000), '/api/og-image'), two)).status, 503);
  assert.deepEqual(hits, ['https://a.example/api/og-image']);
  assert.equal((await weeklyProxy(post('x'.repeat(3_000_001), '/api/og-image'), two)).status, 413);
  assert.equal(hits.length, 1);
  await weeklyProxy(post('{}', '/api/og-image'), { ...env, WEEKLY_ORIGIN: 'https://copy.vercel.app,https://main.netlify.app' });
  assert.equal(hits[1], 'https://main.netlify.app/api/og-image');
});
