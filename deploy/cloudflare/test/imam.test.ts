import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { bodyHash, checkRequest, fromOwnPage, hasPass, passCookie, signRequest } from '../src/imam.ts';

const NOW = 1_800_000_000_000;
const body = new TextEncoder().encode('{"url":"https://example.com"}');
const request = { method: 'POST', path: '/api/audit', ip: '203.0.113.7' };

test('every server uses the same lock', () => {
  const read = (p: string) => readFileSync(new URL(`../../../${p}/imam.ts`, import.meta.url), 'utf8').replace(/\r\n/g, '\n');
  for (const copy of ['web/lib', 'weekly/lib', 'search-lab/lib']) assert.equal(read(copy), read('deploy/cloudflare/src'), copy);
});

test('a signature works only for its own request, key and time', async () => {
  const header = await signRequest('key', { ...request, body }, NOW);
  assert.match(header, /^imam\.\d+\.[0-9a-f]{64}\.[0-9a-f]{64}$/);
  assert.ok(!header.includes('key'));
  assert.equal(await checkRequest('key', header, request, NOW), await bodyHash(body));
  assert.ok(await checkRequest('key', header, request, NOW + 299_000));
  for (const [what, key, changed, at] of [
    ['another key', 'other', request, NOW], ['the word itself as key', 'imam', request, NOW], ['no key', undefined, request, NOW],
    ['another path', 'key', { ...request, path: '/api/og' }, NOW], ['another method', 'key', { ...request, method: 'GET' }, NOW],
    ['another visitor', 'key', { ...request, ip: '198.51.100.1' }, NOW],
    ['too late', 'key', request, NOW + 301_000], ['from the future', 'key', request, NOW - 301_000],
  ] as const) assert.equal(await checkRequest(key, header, changed, at), null, what);
  const [name, at, hash, signature] = header.split('.');
  for (const fake of [null, '', 'imam', 'imam...', `${name}.${Number(at) + 1}.${hash}.${signature}`, `${name}.${at}.${'0'.repeat(64)}.${signature}`, `${header}00`, ` ${header}`]) assert.equal(await checkRequest('key', fake, request, NOW), null, String(fake));
});

test('a line break pasted after the key on one server does not lock it out', async () => {
  assert.ok(await checkRequest('key', await signRequest('key\n', { ...request, body }, NOW), request, NOW));
});

test('the known hash stays the same, so servers on different versions agree', async () => {
  assert.equal(await signRequest('key', { ...request, body }, NOW), 'imam.1800000000.5dc5c505a79bfc2eb22d0e45eff415c6ecf0c965c3d53d6e3e02c1bda74b0927.eb1ebcb32cb52cc095583d2bcd0b595a23b2efd016bee2a8354dd9cf58d97c1a');
});

test('a pass opens the API for a day and cannot be made without the key', async () => {
  const cookie = await passCookie('key', NOW);
  for (const flag of ['HttpOnly', 'Secure', 'SameSite=Strict', 'Path=/']) assert.ok(cookie.includes(flag), flag);
  const value = cookie.split(';')[0];
  assert.equal(await hasPass('key', `a=1; ${value}; b=2`, NOW), true);
  assert.equal(await hasPass('key', value, NOW + 86_399_000), true);
  assert.equal(await hasPass('key', value, NOW + 86_400_000), false);
  assert.equal(await hasPass('other', value, NOW), false);
  assert.equal(await hasPass('key', value.replace(/imam=(\d+)/, (_, t) => `imam=${Number(t) + 9999}`), NOW), false);
  for (const none of [null, '', 'imam=', `x${value}`]) assert.equal(await hasPass('key', none, NOW), false);
});

test('only our own pages count as our own', () => {
  const from = (headers: Record<string, string>) => fromOwnPage(new Headers(headers), 'https://sightaud.com');
  assert.equal(from({ 'sec-fetch-site': 'same-origin' }), true);
  assert.equal(from({ origin: 'https://sightaud.com' }), true);
  assert.equal(from({ referer: 'https://sightaud.com/app' }), true);
  for (const headers of [{}, { 'sec-fetch-site': 'cross-site' }, { 'sec-fetch-site': 'same-site' }, { 'sec-fetch-site': 'none' }, { 'sec-fetch-site': 'cross-site', origin: 'https://sightaud.com' }, { origin: 'https://evil.example' }, { origin: 'null' }, { referer: 'https://sightaud.com.evil.example/' }] as Record<string, string>[]) assert.equal(from(headers), false, JSON.stringify(headers));
});
