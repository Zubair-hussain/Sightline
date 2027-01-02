import { test } from 'node:test';
import assert from 'node:assert/strict';
import { env, memoryDb, outbox, turnstileFetch } from './helpers.js';
import { subscribe } from '../lib/handlers.js';
import { addSubscriber } from '../lib/app.js';
import { signToken, verifyToken } from '../lib/jwt.js';
import { checkEmail, checkName, checkSite } from '../lib/validate.js';
import { checkDay, checkTime, isScheduledNow } from '../lib/schedule.js';
import { verifyTurnstile } from '../lib/turnstile.js';
import { fromEdge } from '../lib/gate.js';
import { IMAM_HEADER, signRequest } from '../lib/imam.js';
import { handleHealth, handleSubscribe } from '../lib/http.js';

const form = { name: 'Ada Lovelace', email: 'Ada@Example.com', site: 'hello.com/pricing?x=1', day: 'Tuesday', time: '5:38 pm', timezone: 'Europe/London', turnstileToken: 'tok' };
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
  assert.deepEqual(ob.sent, [{ email: 'ada@example.com', name: 'Ada Lovelace', site: 'https://hello.com', when: { day: 2, hour: 18, timezone: 'Europe/London' } }]);
  assert.match(String(out.body && (out.body as { message: string }).message), /Tuesday at 6 pm/);
  assert.equal([...db.subs.values()][0].status, 'active');
});

const when = { day: 3, hour: 6, timezone: 'UTC' };
test('the real hand-off posts JSON with the bearer key to the app', async () => {
  const seen: { url: string; init: RequestInit }[] = [];
  const fetcher = (async (url: string, init: RequestInit) => { seen.push({ url, init }); return new Response('{}', { status: 201 }); }) as unknown as typeof fetch;
  await addSubscriber(env, { email: 'a@b.co', name: 'A', site: 'https://b.co', when }, fetcher);
  assert.equal(seen[0].url, 'https://mail.example/api/outreach/report-subscribers/');
  assert.equal((seen[0].init.headers as Record<string, string>).authorization, 'Bearer app-key');
  assert.deepEqual(JSON.parse(String(seen[0].init.body)), { email: 'a@b.co', name: 'A', site: 'https://b.co', send_day: 3, send_hour: 6, timezone: 'UTC', send_at: 'Wednesday at 6 am' });
  const dup = (async () => new Response('{}', { status: 409 })) as unknown as typeof fetch;
  await addSubscriber(env, { email: 'a@b.co', name: 'A', site: 'https://b.co', when }, dup);
  const bad = (async () => new Response('{}', { status: 500 })) as unknown as typeof fetch;
  await assert.rejects(addSubscriber(env, { email: 'a@b.co', name: 'A', site: 'https://b.co', when }, bad));
});

test('a sign-up is refused when the app says no confirmation email went out', async () => {
  const answer = (confirmation: string) => (async (url: string) => (String(url).includes('mail.example')
    ? new Response(JSON.stringify({ created: true, confirmed: false, confirmation }), { status: 201 })
    : turnstileFetch(true)(url))) as unknown as typeof fetch;
  for (const state of ['dry-run', 'failed', 'no-public-address']) {
    const db = memoryDb();
    const out = await subscribe({ body: form, ip: '1.1.1.1' }, { env, db, fetcher: answer(state) });
    assert.equal(out.status, 502, state);
    assert.equal([...db.subs.values()][0].status, 'pending', state);
  }
  const bodies = [];
  for (const state of ['sent', 'recent', 'not-needed']) {
    const out = await subscribe({ body: form, ip: '1.1.1.1' }, { env, db: memoryDb(), fetcher: answer(state) });
    assert.equal(out.status, 200, state);
    bodies.push(JSON.stringify(out.body));
  }
  assert.equal(new Set(bodies).size, 1, 'the answer never reveals who already subscribes');
  assert.match(bodies[0], /confirm button/);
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

test('the origin gate accepts only the matching secret', async () => {
  const req = (v?: string) => new Request('https://x.example', { headers: v ? { 'x-sightline-origin-key': v } : {} });
  assert.equal(await fromEdge(req('origin-secret'), 'origin-secret'), '');
  assert.equal(await fromEdge(req('wrong'), 'origin-secret'), null);
  assert.equal(await fromEdge(req(), 'origin-secret'), null);
});

test('a signed sign-up is accepted once it matches its key, visitor and body', async () => {
  const { deps } = setup();
  const good = JSON.stringify(form);
  const send = async (key: string, ip = '203.0.113.5', body = good, extra: Record<string, string> = {}) => handleSubscribe(new Request('https://w.example/api/weekly/subscribe', { method: 'POST', headers: {
    'content-type': 'application/json', 'x-sightline-client-ip': ip, ...extra,
    [IMAM_HEADER]: await signRequest(key, { method: 'POST', path: '/api/weekly/subscribe', ip: '203.0.113.5', body: new TextEncoder().encode(good) }),
  }, body }), '203.0.113.5', () => deps);
  assert.equal((await send('origin-secret')).status, 200);
  assert.equal((await send('wrong')).status, 404);
  assert.equal((await send('wrong', undefined, undefined, { 'x-sightline-origin-key': 'origin-secret' })).status, 404, 'a bad signature is not rescued by the plain key');
  assert.equal((await send('origin-secret', '198.51.100.1')).status, 404);
  assert.equal((await send('origin-secret', undefined, good.replace('Ada', 'Eve'))).status, 400);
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


test('times round to the nearest hour and keep the am or pm the visitor chose', () => {
  const hour = (t: string) => { const r = checkTime(t); return r.ok ? r.value : null; };
  assert.equal(hour('5:20 am'), 5);
  assert.equal(hour('5:20 pm'), 17);
  assert.equal(hour('5:38 pm'), 18);
  assert.equal(hour('5:45 am'), 6);
  assert.equal(hour('17:29'), 17);
  assert.equal(hour('17:30'), 18);
  assert.equal(hour('11:45 am'), 12);
  assert.equal(hour('12:10 am'), 0);
  assert.equal(hour('12:40 pm'), 13);
  assert.equal(hour('11:50 pm'), 23, 'never rolls into the next day');
  assert.equal(hour('25:00'), null);
  assert.equal(hour('soon'), null);
});

test('the report goes only on the chosen weekday and hour in the visitor\'s own time zone', () => {
  const tue6pm = { day: 2, hour: 18, timezone: 'Europe/London' };
  assert.equal(isScheduledNow(tue6pm, new Date('2026-12-15T18:10:00Z')), true);  // Tue 15 Dec, GMT
  assert.equal(isScheduledNow(tue6pm, new Date('2026-12-16T18:10:00Z')), false); // Wednesday
  assert.equal(isScheduledNow(tue6pm, new Date('2026-12-15T17:59:00Z')), false); // wrong hour
  assert.equal(isScheduledNow({ day: 2, hour: 18, timezone: 'Asia/Karachi' }, new Date('2026-12-15T13:10:00Z')), true); // 18:10 PKT
  assert.equal(checkDay('friday').ok, true);
  assert.equal(checkDay(9).ok, false);
});

test('both hosts share one entry point: the edge key is required and bodies are limited', async () => {
  const { deps } = setup();
  const send = (body: string, key = 'origin-secret') => handleSubscribe(new Request('https://w.example/api/weekly/subscribe', { method: 'POST', headers: { 'content-type': 'application/json', 'x-sightline-origin-key': key }, body }), '203.0.113.5', () => deps);
  assert.equal((await send(JSON.stringify(form))).status, 200);
  assert.equal((await send(JSON.stringify(form), 'wrong')).status, 404);
  assert.equal((await send('x'.repeat(4001))).status, 413);
  assert.equal((await send('{')).status, 400);
});

test('health says ready or not, never which setting is missing', async () => {
  assert.deepEqual(await handleHealth(() => setup().deps).json(), { status: 'ok', service: 'sightline-weekly' });
  const down = handleHealth(() => { throw new Error('DATABASE_URL is not set'); });
  assert.equal(down.status, 503);
  assert.ok(!(await down.text()).includes('DATABASE_URL'));
});
