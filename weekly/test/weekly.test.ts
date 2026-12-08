import { test } from 'node:test';
import assert from 'node:assert/strict';
import { env, memoryDb, outbox, turnstileFetch } from './helpers.js';
import { subscribe } from '../lib/handlers.js';
import { addSubscriber } from '../lib/app.js';
import { signToken, verifyToken } from '../lib/jwt.js';
import { checkEmail, checkName, checkSite } from '../lib/validate.js';
import { verifyTurnstile } from '../lib/turnstile.js';
import { fromEdge } from '../lib/gate.js';

const form = { name: 'Ada Lovelace', email: 'Ada@Example.com', site: 'hello.com/pricing?x=1', turnstileToken: 'tok' };
const setup = (ok = true) => { const db = memoryDb(); const ob = outbox(); return { db, ob, deps: { env, db, forward: ob.forward, fetcher: turnstileFetch(ok) } }; };

test('validation cleans input and rejects bad values', () => {
  assert.deepEqual(checkEmail(' Ada@Example.com '), { ok: true, value: 'ada@example.com' });
  assert.equal(checkEmail('nope').ok, false);
  assert.equal(checkEmail('a@b').ok, false);
  assert.deepEqual(checkName('  Ada\n  <b>Lovelace</b> '), { ok: true, value: 'Ada b Lovelace /b' });
  assert.equal(checkName('').ok, false);
  assert.deepEqual(checkSite('hello.com/pricing?x=1'), { ok: true, value: 'https://hello.com' });
  assert.equal(checkSite('http://127.0.0.1').ok, false);
  assert.equal(checkSite('https://user:pw@hello.com').ok, false);
  assert.equal(checkSite('localhost').ok, false);
});

test('signing up stores the subscriber and hands name, email and site to the email app', async () => {
  const { db, ob, deps } = setup();
  const out = await subscribe({ body: form, ip: '203.0.113.5' }, deps);
  assert.equal(out.status, 200);
  assert.deepEqual(ob.sent, [{ email: 'ada@example.com', name: 'Ada Lovelace', site: 'https://hello.com' }]);
  assert.equal([...db.subs.values()][0].status, 'active');
});

test('the real hand-off posts JSON with the bearer key to the app', async () => {
  const seen: { url: string; init: RequestInit }[] = [];
  const fetcher = (async (url: string, init: RequestInit) => { seen.push({ url, init }); return new Response('{}', { status: 201 }); }) as unknown as typeof fetch;
  await addSubscriber(env, { email: 'a@b.co', name: 'A', site: 'https://b.co' }, fetcher);
  assert.equal(seen[0].url, 'https://mail.example/api/outreach/report-subscribers/');
  assert.equal((seen[0].init.headers as Record<string, string>).authorization, 'Bearer app-key');
  assert.deepEqual(JSON.parse(String(seen[0].init.body)), { email: 'a@b.co', name: 'A', site: 'https://b.co' });
  const dup = (async () => new Response('{}', { status: 409 })) as unknown as typeof fetch;
  await addSubscriber(env, { email: 'a@b.co', name: 'A', site: 'https://b.co' }, dup);
  const bad = (async () => new Response('{}', { status: 500 })) as unknown as typeof fetch;
  await assert.rejects(addSubscriber(env, { email: 'a@b.co', name: 'A', site: 'https://b.co' }, bad));
});

test('when the email app is down the visitor is told to retry', async () => {
  const db = memoryDb(); const ob = outbox(true);
  const out = await subscribe({ body: form, ip: '1.1.1.1' }, { env, db, forward: ob.forward, fetcher: turnstileFetch(true) });
  assert.equal(out.status, 502);
  assert.equal([...db.subs.values()][0].status, 'pending');
});

test('a failed human check stops the signup before anything is stored or sent', async () => {
  const { db, ob, deps } = setup(false);
  const out = await subscribe({ body: form, ip: '203.0.113.5' }, deps);
  assert.equal(out.status, 400);
  assert.equal(db.subs.size, 0);
  assert.equal(ob.sent.length, 0);
});

test('a Turnstile token made for another site is refused', async () => {
  const bad = await verifyTurnstile({ secret: 's', token: 't', hostname: 'sightaud.com' }, turnstileFetch(true, 'evil.example'));
  assert.deepEqual(bad, { ok: false, reason: 'wrong-hostname' });
  assert.equal((await verifyTurnstile({ secret: 's', token: '', hostname: 'sightaud.com' }, turnstileFetch(true))).ok, false);
});

test('rate limits stop repeat sign-ups for one address', async () => {
  const { deps } = setup();
  for (let i = 0; i < 3; i++) assert.equal((await subscribe({ body: form, ip: `10.0.0.${i}` }, deps)).status, 200);
  const blocked = await subscribe({ body: form, ip: '10.0.0.9' }, deps);
  assert.equal(blocked.status, 429);
});

test('tokens only work for their own purpose and fail when edited or expired', async () => {
  const id = '00000000-0000-4000-8000-000000000001';
  const t = await signToken(env.jwtSecret, 'confirm', id, '48h');
  assert.equal(await verifyToken(env.jwtSecret, 'confirm', t), id);
  assert.equal(await verifyToken(env.jwtSecret, 'unsubscribe', t), null);
  assert.equal(await verifyToken('y'.repeat(48), 'confirm', t), null);
  assert.equal(await verifyToken(env.jwtSecret, 'confirm', t.slice(0, -2) + 'xx'), null);
  assert.equal(await verifyToken(env.jwtSecret, 'confirm', await signToken(env.jwtSecret, 'confirm', id, '-1h')), null);
  assert.equal(await verifyToken(env.jwtSecret, 'confirm', 'garbage'), null);
});

test('the origin gate accepts only the matching secret', () => {
  const req = (v?: string) => new Request('https://x.example', { headers: v ? { 'x-sightline-origin-key': v } : {} });
  assert.equal(fromEdge(req('origin-secret'), 'origin-secret'), true);
  assert.equal(fromEdge(req('wrong'), 'origin-secret'), false);
  assert.equal(fromEdge(req(), 'origin-secret'), false);
});

const report = (score: number): SL.Report => ({
  version: '1', url: 'https://hello.com', finalUrl: 'https://hello.com/', startedAt: '', durationMs: 1, score,
  meta: { status: 200, title: 'Hello', server: '', redirects: [] },
  categories: {
    seo: { score, summary: { pass: 3, warn: 1, fail: 1, info: 0 }, checks: [
      { id: 'a', title: 'Missing meta description', status: 'fail', detail: 'None found.', fix: 'Add one under 155 characters.', weight: 2 },
      { id: 'b', title: 'Long title', status: 'warn', detail: '72 characters', fix: 'Shorten it.', weight: 1 },
      { id: 'c', title: 'HTTPS', status: 'pass', detail: '', weight: 1 },
    ] },
  } as SL.Report['categories'],
});

