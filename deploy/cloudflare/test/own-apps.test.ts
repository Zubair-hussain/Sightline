import { test } from 'node:test';
import assert from 'node:assert/strict';
import { passCookie } from '../src/imam.ts';
import { unlock } from '../src/lock.ts';

const env = { ORIGIN_SECRET: 'origin' };
const cookie = (await passCookie('origin')).split(';')[0]!;
const ask = async (path: string, headers: Record<string, string>, subdomain = false) => {
  const request = new Request(`https://sightaud.com${path}`, { method: 'POST', headers, body: '{}' });
  const out = await unlock(request, new URL(request.url), env, subdomain);
  return out === request ? 'in' : (out as Response).status;
};
const app = { 'x-sightline-app': 'mac/1.2.0', cookie };

test('our apps reach the picture maker with a pass, and nothing else', async () => {
  assert.equal(await ask('/api/og-image', app), 'in');
  assert.equal(await ask('/api/og-image', { ...app, 'x-sightline-app': 'linux/1.2.0' }), 'in');
  assert.equal(await ask('/api/og-image', { ...app, 'x-sightline-app': 'package/1.2.0' }), 'in');
  for (const path of ['/api/audit', '/api/weekly/subscribe', '/api/og-image/', '/api/og']) assert.equal(await ask(path, app), 401, path);
  assert.equal(await ask('/api/og-image', app, true), 401, 'not on the backend subdomains');
});

test('no pass, a wrong pass, no app name or another website: refused', async () => {
  assert.equal(await ask('/api/og-image', { 'x-sightline-app': 'mac/1.2.0' }), 401);
  assert.equal(await ask('/api/og-image', { ...app, cookie: `${cookie}0` }), 401);
  assert.equal(await ask('/api/og-image', { cookie }), 401);
  assert.equal(await ask('/api/og-image', { ...app, 'x-sightline-app': 'windows/1.2.0' }), 401);
  assert.equal(await ask('/api/og-image', { ...app, origin: 'https://evil.example' }), 401);
  assert.equal(await ask('/api/og-image', { ...app, 'sec-fetch-site': 'cross-site' }), 401);
});
