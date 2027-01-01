import { test } from 'node:test';
import assert from 'node:assert/strict';
import { handlePicture, pictureDeps, type Counter, type PictureDeps } from '../lib/picture.js';
import { signRequest, IMAM_HEADER } from '../lib/imam.js';
import { checkPaint, paint, paintPrompt, PaintError } from '../../src/og/paint.js';

const PNG = 'data:image/png;base64,iVBORw0KGgo=';
function counter(): Counter & { all: Map<string, number> } {
  const all = new Map<string, number>();
  return { all, async add(k, limit) { const n = all.get(k) ?? 0; if (n >= limit) return null; all.set(k, n + 1); return n + 1; }, async undo(k) { all.set(k, Math.max(0, (all.get(k) ?? 0) - 1)); }, async read(k) { return all.get(k) ?? 0; } };
}
const setup = (more: Partial<PictureDeps> = {}) => { const count = counter(); let made = 0; const deps: PictureDeps = { secret: 'edge', on: true, perMonth: 3, perPerson: 2, count, now: () => new Date('2027-01-05T10:00:00Z'), paint: async () => { made++; return PNG; }, ...more }; return { deps, count, made: () => made }; };
async function ask(body: unknown, ip = '203.0.113.7', method = 'POST', secret = 'edge'): Promise<Request> {
  const text = method === 'POST' ? JSON.stringify(body) : undefined;
  return new Request('https://w.example/api/og-image', { method, body: text, headers: { 'x-sightline-client-ip': ip, [IMAM_HEADER]: await signRequest(secret, { method, path: '/api/og-image', ip, body: text === undefined ? undefined : new TextEncoder().encode(text) }) } });
}

test('off until the owner turns it on, and never open to a direct visitor', async () => {
  const { deps, made } = setup();
  assert.equal(pictureDeps(counter(), {}).on, false);
  assert.equal(pictureDeps(counter(), { GEMINI_API_KEY: 'k' }).on, false);
  assert.equal(pictureDeps(counter(), { OG_AI: 'on' }).on, false);
  assert.equal(pictureDeps(counter(), { OG_AI: 'on', GEMINI_API_KEY: 'k', OG_AI_PER_MONTH: '-4' }).perMonth, 20);
  assert.equal((await handlePicture(await ask({ title: 'A' }), { ...deps, on: false })).status, 503);
  assert.equal((await handlePicture(await ask({ title: 'A' }), { ...deps, secret: '' })).status, 503);
  assert.equal((await handlePicture(new Request('https://w.example/api/og-image', { method: 'POST', body: '{"title":"A"}' }), deps)).status, 404);
  assert.equal((await handlePicture(await ask({ title: 'A' }, undefined, 'POST', 'wrong'), deps)).status, 404);
  assert.equal(made(), 0);
});

test('limits per person and per month hold, also for many requests at once', async () => {
  const one = setup();
  const got = await Promise.all(Array.from({ length: 6 }, async () => (await handlePicture(await ask({ title: 'A' }), one.deps)).status));
  assert.deepEqual(got.sort(), [200, 200, 429, 429, 429, 429]);
  assert.equal(one.made(), 2);
  const third = await handlePicture(await ask({ title: 'A' }, '198.51.100.1'), one.deps);
  assert.deepEqual(await third.json(), { picture: PNG, left: 0 });
  const full = await handlePicture(await ask({ title: 'A' }, '198.51.100.2'), one.deps);
  assert.equal(full.status, 429); assert.match((await full.json() as { error: string }).error, /this month/);
  assert.equal(one.made(), 3);
  assert.ok(![...one.count.all.keys()].some((k) => k.includes('203.0.113.7')), 'no address is stored');
});

test('a picture that cost nothing is given back; a refused or slow one stays counted', async () => {
  for (const [status, left] of [[429, 2], [502, 2], [422, 1], [504, 1]] as const) {
    const { deps } = setup({ paint: async () => { throw new PaintError('no', status); } });
    assert.equal((await handlePicture(await ask({ title: 'A' }), deps)).status, status);
    assert.deepEqual(await (await handlePicture(await ask(null, undefined, 'GET'), deps)).json(), { ready: true, left }, String(status));
  }
});

test('bad requests cost nothing', async () => {
  const { deps, made } = setup();
  for (const body of [null, {}, { title: '  ' }, { title: 'A', picture: 'https://example.com/a.png', change: 'x' }, { title: 'A', picture: 'data:image/svg+xml;base64,AAAA', change: 'x' }, { title: 'A', picture: PNG }]) assert.equal((await handlePicture(await ask(body), deps)).status, 400, JSON.stringify(body));
  const changed = await ask({ title: 'A' }); const other = new Request(changed.url, { method: 'POST', headers: changed.headers, body: '{"title":"B"}' });
  assert.equal((await handlePicture(other, deps)).status, 400);
  assert.equal(made(), 0);
});

test('asks Google the right way and reads its answer', async () => {
  const asked = checkPaint({ title: 'Say "hi"\n', prompt: 'a red fox', size: 'square', words: 'right', colour: '#ff0000', extra: 1 });
  assert.ok(asked.ok);
  assert.match(paintPrompt(asked.value), /Do not draw any text/);
  let seen: { url: string; init: RequestInit } | undefined;
  const answer = (body: unknown, status = 200) => (async (url: string, init: RequestInit) => { seen = { url, init }; return Response.json(body, { status }); }) as unknown as typeof fetch;
  const image = (data: string, thought = false) => ({ thought, inlineData: { mimeType: 'image/png', data } });
  assert.equal(await paint(asked.value, { key: 'k', base: 'https://gateway.example/', fetcher: answer({ candidates: [{ content: { parts: [image('ZHJhZnQ=', true), { text: 'x' }, image('ZG9uZQ==')] } }] }) }), 'data:image/png;base64,ZG9uZQ==');
  assert.equal(seen!.url, 'https://gateway.example/v1beta/models/gemini-nano-banana-3:generateContent');
  assert.equal((seen!.init.headers as Record<string, string>)['x-goog-api-key'], 'k');
  const sent = JSON.parse(String(seen!.init.body)); assert.deepEqual(sent.generationConfig.imageConfig, { aspectRatio: '1:1', imageSize: '1K' });
  for (const [body, status, want] of [[{}, 429, 429], [{}, 500, 502], [{}, 403, 502], [{ promptFeedback: { blockReason: 'SAFETY' } }, 200, 422]] as const) await assert.rejects(paint(asked.value, { key: 'k', fetcher: answer(body, status) }), (e) => e instanceof PaintError && e.status === want);
  await assert.rejects(paint(asked.value, { key: 'k', fetcher: (async () => { throw new Error('x'); }) as unknown as typeof fetch }), (e) => e instanceof PaintError && e.status === 504);
});
