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
  assert.equal(seen.init.body, '{"name":"A"}');
});

test('confirm passes the token and the redirect back to the browser untouched', async () => {
  globalThis.fetch = async (url, init) => {
    seen = { url: String(url), init };
    return new Response(null, { status: 302, headers: { location: 'https://sightaud.com/weekly-report?status=confirmed' } });
  };
  const res = await weeklyProxy(new Request('https://sightaud.com/api/weekly/confirm?token=abc'), env);
  assert.equal(res.status, 302);
  assert.equal(res.headers.get('location'), 'https://sightaud.com/weekly-report?status=confirmed');
  assert.equal(seen.url, 'https://weekly.example/api/weekly/confirm?token=abc');
  assert.equal(seen.init.redirect, 'manual');
});

test('wrong methods, unknown paths and oversized bodies never reach the backend', async () => {
  globalThis.fetch = async () => { throw new Error('should not be called'); };
  assert.equal((await weeklyProxy(new Request('https://sightaud.com/api/weekly/subscribe'), env)).status, 405);
  assert.equal((await weeklyProxy(post('{}', '/api/weekly/admin'), env)).status, 404);
  assert.equal((await weeklyProxy(post('x'.repeat(4001)), env)).status, 413);
});

test('reports not set up when the backend address or key is missing, and 502 when it is down', async () => {
  assert.equal((await weeklyProxy(post('{}'), {})).status, 503);
  globalThis.fetch = async () => { throw new Error('down'); };
  assert.equal((await weeklyProxy(post('{}'), env)).status, 502);
});
