import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { CONFIG, edit, forward, LAYOUTS, makeCard, read, SIZES, STYLES, toSvg, TOPICS, type CardRequest } from '../src/og';
import { features } from '../src/og/features';
import { contrast } from '../src/og/colour';
import { drawOgImage, pictureFile } from '../src/engine/og-image';
import { paintPicture } from '../src/engine/paint-client';
import { MAKER, MAKER_EN } from '../renderer/src/i18n-maker';
import { isLinux } from '../renderer/src/themes';

const root = path.join(__dirname, '..', '..');
const measure = (text: string, size: number) => [...text].length * size * 0.56;
const size = (png: Buffer) => [png.readUInt32BE(16), png.readUInt32BE(20)];

test('the model gives the same answers here as in the training code', () => {
  const probe = JSON.parse(readFileSync(path.join(root, 'test/fixtures/og-probe.json'), 'utf8')) as { texts: string[]; feature_count: number[]; first_features: number[][]; topic: number[][]; mood: number[][]; colour: number[][] };
  assert.ok(probe.texts.length >= 5);
  probe.texts.forEach((text, n) => {
    const f = features(text); assert.equal(f.length, probe.feature_count[n], text); assert.deepEqual(f.slice(0, probe.first_features[n]!.length), probe.first_features[n], text);
    const o = forward(text);
    for (const key of ['topic', 'mood', 'colour'] as const) { assert.equal(o[key].length, probe[key][n]!.length); probe[key][n]!.forEach((v, i) => assert.ok(Math.abs(v - o[key][i]!) < 1e-3 * (1 + Math.abs(v)), `${text} ${key} ${i}: ${v} ${o[key][i]}`)); }
  });
});

test('the words fit the card in every layout, size and length', () => {
  const titles = ['One', 'How we got our first 100 customers', 'Donaudampfschifffahrtsgesellschaftskapitänsmütze', 'word '.repeat(60), '如何在两年内还清三十万元贷款并开始存钱', 'كيف تختار أول كاميرا لك'];
  for (const title of titles) for (const layout of LAYOUTS) for (const s of Object.keys(SIZES) as (keyof typeof SIZES)[]) for (const subtitle of [undefined, 'A long description that goes on for a while. '.repeat(6)]) {
    const c = makeCard({ title, subtitle, layout, size: s, site: 'hello.com' }, measure);
    for (const t of c.texts) {
      const w = measure(t.text, t.size); const left = t.anchor === 'middle' ? t.x - w / 2 : t.anchor === 'end' ? t.x - w : t.x; const what = `${layout} ${s} ${title.slice(0, 12)}: ${t.text.slice(0, 30)}`;
      assert.ok(left >= 0 && left + w <= c.width + 1, `${what} x ${left} ${w}`); assert.ok(t.y - t.size * 0.8 >= 0 && t.y <= c.height, `${what} y ${t.y}`);
    }
  }
});

test('every topic, mood and background has readable text', () => {
  for (const topic of TOPICS) for (const mood of CONFIG.moods) for (const colour of [undefined, '#ffff00', '#000000', '#ffffff', '#c1121f']) for (const variant of [0, 3]) {
    const { palette } = makeCard({ title: 'A', topic, mood, colour, variant }, measure);
    assert.ok(contrast(palette.ink, palette.bg) >= 7, `${topic} ${mood} ${colour}`); assert.ok(contrast(palette.soft, palette.bg) >= 4.5, `${topic} ${mood} ${colour} small text`);
  }
  assert.deepEqual([...TOPICS].sort(), [...CONFIG.topics].sort());
});

test('the same request always gives the same picture, and nothing is loaded or run', () => {
  const req: CardRequest = { title: '<script>alert(1)</script> & "x"', site: '</svg>', photo: 'https://example.com/a.png', logo: 'javascript:alert(1)' };
  const svg = toSvg(makeCard(req, measure));
  assert.equal(svg, toSvg(makeCard(req, measure)));
  assert.ok(!svg.includes('<script') && (svg.match(/https?:[^"'\s)]+/g) ?? []).every((u) => u.startsWith('http://www.w3.org/')) && !svg.includes('javascript:') && svg.split('</svg>').length === 2);
  for (const id of ['background', 'art', 'words']) assert.ok(svg.includes(`<g id="${id}"`));
  for (const style of Object.keys(STYLES) as (keyof typeof STYLES)[]) assert.ok(!/NaN|undefined|Infinity/.test(toSvg(makeCard({ title: 'A', style }, measure))), style);
});

test('no illustration when the model is unsure, unless one is chosen', () => {
  const plain = (r: CardRequest) => makeCard(r, measure).over; const unsure = 'Guide to Python decorators';
  assert.ok(read(unsure).topicSure < 0.45); assert.equal(plain({ title: unsure }), plain({ title: unsure, icon: false }));
  assert.notEqual(plain({ title: unsure, topic: 'food' }), plain({ title: unsure, topic: 'food', icon: false }));
  assert.equal(read('48 hours in Lisbon').topic, 'travel'); assert.notEqual(plain({ title: '48 hours in Lisbon' }), plain({ title: '48 hours in Lisbon', icon: false }));
  assert.ok(edit({ title: 'A' }, 'dark green').request.colour);
});

test('changes in plain words', () => {
  const from: CardRequest = { title: 'A', layout: 'left' };
  const check = (words: string, want: Partial<CardRequest>) => { const e = edit(from, words); for (const [k, v] of Object.entries(want)) assert.equal(e.request[k as keyof CardRequest], v, `${words}: ${k}`); };
  check('make it darker', { dark: true, colour: undefined }); check('Lighter please', { dark: false }); check('bigger title and text in the middle', { scale: 1.2, layout: 'center' });
  check('square with mountains', { size: 'square', style: 'ridges' }); check('no illustration', { icon: false }); check('change the title to "New title"', { title: 'New title' });
  check('subtitle: “Hello there”', { subtitle: 'Hello there', title: 'A' }); check('use #ff8800', { colour: '#ff8800' }); check('another design', { variant: 1, layout: undefined });
  check('text on the right', { layout: 'right' }); check('transparent background', { transparent: true }); check('more elegant', { mood: 'premium' });
  assert.deepEqual(edit(from, 'qwertz').done, []); assert.deepEqual(from, { title: 'A', layout: 'left' });
});

test('PNG files have the right size, in several scripts', async () => {
  assert.deepEqual(size((await drawOgImage({ title: 'Hello world', site: 'hello.com' })).png), [1200, 630]);
  const logo = await pictureFile(path.join(root, 'web/public/apple-touch-icon.png'));
  assert.deepEqual(size((await drawOgImage({ title: 'Hello', size: 'story', logo, photo: logo })).png), [1080, 1920]);
  await assert.rejects(pictureFile('notes.txt'), /PNG, JPEG/);
});

test('an AI picture: own key goes straight to Google, otherwise through the site with its pass', async () => {
  const seen: { url: string; headers: Headers }[] = [];
  const fetcher = (async (url: string, init: RequestInit = {}) => {
    seen.push({ url, headers: new Headers(init.headers) });
    if (url.includes('googleapis')) return Response.json({ candidates: [{ content: { parts: [{ inlineData: { mimeType: 'image/png', data: 'AA==' } }] } }] });
    return url.endsWith('/privacy') ? new Response('', { headers: { 'set-cookie': 'pass=abc; Path=/; HttpOnly' } }) : Response.json({ picture: 'data:image/png;base64,AA==', left: 1 });
  }) as unknown as typeof fetch;
  assert.deepEqual(await paintPicture({ title: 'A' }, { app: 'package', key: 'k', fetcher }), { picture: 'data:image/png;base64,AA==' });
  assert.equal(seen.length, 1); seen.length = 0;
  assert.deepEqual(await paintPicture({ title: 'A' }, { app: 'mac', fetcher }), { picture: 'data:image/png;base64,AA==', left: 1 });
  assert.equal(seen[1]!.headers.get('cookie'), 'pass=abc'); assert.match(seen[1]!.headers.get('x-sightline-app')!, /^mac\/\d+\.\d+\.\d+$/);
  await assert.rejects(paintPicture({ title: 'A' }, { app: 'linux', fetcher: (async (u: string) => (u.endsWith('/privacy') ? new Response('') : Response.json({ error: 'Switched off' }, { status: 503 }))) as unknown as typeof fetch }), /Switched off/);
});

test('the picture maker is translated completely, and shown on Linux but not on phones', () => {
  const keys = Object.keys(MAKER_EN).sort();
  assert.deepEqual(Object.keys(MAKER).sort(), ['ar', 'de', 'es', 'fr', 'hi', 'it', 'ja', 'ko', 'pt', 'ru', 'tr', 'ur', 'zh']);
  for (const [lang, strings] of Object.entries(MAKER)) {
    assert.deepEqual(Object.keys(strings).sort(), keys, lang);
    for (const [key, text] of Object.entries(strings)) assert.ok(text, `${lang} ${key}`);
    // A line in the wrong place would put these in another string.
    assert.ok(strings['mk.left'].includes('{n}') && strings['mk.unknown'].includes('{a}') && strings['mk.aiNote'].includes('Netlify') && strings['mk.lookHint'].includes('calm') && strings['mk.png'].includes('PNG') && strings['mk.can8'].includes('Nano Banana 3'), lang);
  }
  assert.ok(isLinux('Mozilla/5.0 (X11; Linux x86_64)')); assert.ok(!isLinux('Mozilla/5.0 (Linux; Android 14)')); assert.ok(!isLinux('Mozilla/5.0 (Windows NT 10.0)'));
  assert.ok(read('A').topics.length === 20);
});
