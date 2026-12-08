import { test } from 'node:test';
import assert from 'node:assert/strict';
import { env, memoryDb, mailbox, turnstileFetch } from './helpers.js';
import { subscribe, confirm, unsubscribe, unsubscribePage } from '../lib/handlers.js';
import { signToken, verifyToken } from '../lib/jwt.js';
import { checkEmail, checkName, checkSite } from '../lib/validate.js';
import { verifyTurnstile } from '../lib/turnstile.js';
import { buildReport, deltaText, topIssues } from '../lib/report-email.js';
import { runWeekly } from '../lib/weekly-run.js';
import { fromEdge } from '../lib/gate.js';

const form = { name: 'Ada Lovelace', email: 'Ada@Example.com', site: 'hello.com/pricing?x=1', turnstileToken: 'tok' };
const setup = (ok = true) => { const db = memoryDb(); const mb = mailbox(); return { db, mb, deps: { env, db, send: mb.send, fetcher: turnstileFetch(ok) } }; };
const tokenFromMail = (html: string) => decodeURIComponent(html.match(/token=([^"&]+)/)![1]);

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

test('signing up sends a confirmation email and stays pending until the link is used', async () => {
  const { db, mb, deps } = setup();
  const out = await subscribe({ body: form, ip: '203.0.113.5' }, deps);
  assert.equal(out.status, 200);
  assert.equal(mb.sent.length, 1);
  assert.equal(mb.sent[0].to, 'ada@example.com');
  assert.match(mb.sent[0].subject, /Confirm/);
  assert.equal([...db.subs.values()][0].status, 'pending');
  assert.equal([...db.subs.values()][0].site_url, 'https://hello.com');

  const res = await confirm(tokenFromMail(mb.sent[0].html), deps);
  assert.equal(res.status, 302);
  assert.match(res.headers!.location, /status=confirmed$/);
  assert.equal([...db.subs.values()][0].status, 'active');
  assert.equal(mb.sent.length, 2); // welcome email
});

test('a failed human check stops the signup before anything is stored or sent', async () => {
  const { db, mb, deps } = setup(false);
  const out = await subscribe({ body: form, ip: '203.0.113.5' }, deps);
  assert.equal(out.status, 400);
  assert.equal(db.subs.size, 0);
  assert.equal(mb.sent.length, 0);
});

test('a Turnstile token made for another site is refused', async () => {
  const bad = await verifyTurnstile({ secret: 's', token: 't', hostname: 'sightaud.com' }, turnstileFetch(true, 'evil.example'));
  assert.deepEqual(bad, { ok: false, reason: 'wrong-hostname' });
  assert.equal((await verifyTurnstile({ secret: 's', token: '', hostname: 'sightaud.com' }, turnstileFetch(true))).ok, false);
});

test('an address that is already active gets the same reply and no second email', async () => {
  const { mb, deps } = setup();
  await subscribe({ body: form, ip: '1.1.1.1' }, deps);
  await confirm(tokenFromMail(mb.sent[0].html), deps);
  const before = mb.sent.length;
  const again = await subscribe({ body: form, ip: '1.1.1.1' }, deps);
  assert.equal(again.status, 200);
  assert.equal(mb.sent.length, before);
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

test('a bad confirm link changes nothing', async () => {
  const { db, deps } = setup();
  const res = await confirm('not-a-token', deps);
  assert.match(res.headers!.location, /status=invalid$/);
  assert.equal(db.subs.size, 0);
});

test('unsubscribe needs POST: opening the link only shows a button', async () => {
  const { db, mb, deps } = setup();
  await subscribe({ body: form, ip: '2.2.2.2' }, deps);
  await confirm(tokenFromMail(mb.sent[0].html), deps);
  const sub = [...db.subs.values()][0];
  const token = await signToken(env.jwtSecret, 'unsubscribe', sub.id, '30d');
  const page = unsubscribePage(token, deps);
  assert.equal(page.status, 200);
  assert.equal(sub.status, 'active');
  const done = await unsubscribe(token, deps);
  assert.equal(done.status, 200);
  assert.equal(sub.status, 'unsubscribed');
  assert.equal((await unsubscribe('bad', deps)).status, 400);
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

test('the report ranks failures first, shows the change since last week and escapes names', () => {
  assert.equal(topIssues(report(80)).issues[0].title, 'Missing meta description');
  assert.match(deltaText(80, 70), /Up 10 points from last week \(70\)/);
  assert.match(deltaText(60, 70), /Down 10 points/);
  assert.match(deltaText(70, 70), /Unchanged/);
  assert.match(deltaText(70, null), /first report/);
  const built = buildReport({ name: '<script>x</script>', site: 'https://hello.com', report: report(80), previousScore: 70, auditLink: 'https://sightaud.com/app?url=x', unsubscribe: 'https://sightaud.com/api/weekly/unsubscribe?token=t' });
  assert.ok(!built.html.includes('<script>'));
  assert.match(built.subject, /hello\.com: 80\/100 \(\+10\)/);
  assert.match(built.text, /How to fix: Add one under 155 characters/);
  assert.equal(built.fails, 1);
});

test('the weekly run reports each due subscriber once, keeps going after a failure and skips recent ones', async () => {
  const { db, mb } = setup();
  const mk = async (email: string, site: string) => { const s = await db.upsertPending(email, 'N', site); await db.activate(s.id); return s; };
  const ok = await mk('a@x.com', 'https://ok.example');
  const bad = await mk('b@x.com', 'https://bad.example');
  const recent = await mk('c@x.com', 'https://recent.example');
  recent.last_sent_at = new Date().toISOString();
  const audit = async (url: string) => { if (url.includes('bad')) throw new Error('unreachable'); return report(75); };
  const summary = await runWeekly({ env, db, audit, send: mb.send }, 20);
  assert.deepEqual(summary, { due: 2, sent: 1, failed: 1 });
  assert.equal(mb.sent.length, 1);
  assert.equal(mb.sent[0].to, 'a@x.com');
  assert.match(mb.sent[0].headers!['List-Unsubscribe'], /api\/weekly\/unsubscribe\?token=/);
  assert.equal(mb.sent[0].headers!['List-Unsubscribe-Post'], 'List-Unsubscribe=One-Click');
  assert.equal(ok.last_score, 75);
  assert.equal(bad.send_failures, 1);
  assert.equal((await runWeekly({ env, db, audit, send: mb.send }, 20)).due, 1); // only the failed one is still due
});
