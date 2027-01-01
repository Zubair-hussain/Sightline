import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { edit, makeCard, read, SIZES, TOPICS } from '../src/og/index';

const page = readFileSync('web/components/OgMaker.tsx', 'utf8');
const list = (name: string) => page.slice(page.indexOf(`const ${name}`)).split('\n')[0]!;

test('the OG image generator offers every topic and size the engine knows', () => {
  for (const t of TOPICS) assert.ok(list('TOPICS').includes(`'${t}'`), t);
  for (const [name, [w, h]] of Object.entries(SIZES)) assert.ok(list('SIZES').includes(`['${name}', `) && list('SIZES').includes(`${w} x ${h}`), name);
  assert.equal(list('TOPICS').split("', '").length, TOPICS.length);
});

test('the model reads a title, and plain words change the picture', () => {
  assert.equal(read('Apple pie for two').topic, 'food');
  const request = { title: '48 hours in Lisbon', size: 'og' as const };
  const changed = edit(request, 'darker, square').request;
  const card = makeCard(changed, (text, size) => text.length * size * 0.55);
  assert.deepEqual([changed.dark, card.width, card.height], [true, 1080, 1080]);
});

test('the picture maker is part of the Open Graph checker, not a page of its own', () => {
  assert.ok(!existsSync('web/app/tools/og-image-generator'));
  for (const file of ['web/app/sitemap.ts', 'web/app/page.tsx', 'web/components/SiteChrome.tsx', 'llms.txt']) assert.ok(!readFileSync(file, 'utf8').includes('/tools/og-image-generator'), file);
  assert.match(readFileSync('web/components/OgTool.tsx', 'utf8'), /id="generate"/);
});

test('the sidebar starts closed, and layout and sidebar agree on where the choice is kept', () => {
  const layout = readFileSync('web/app/layout.tsx', 'utf8');
  const key = readFileSync('web/components/Sidebar.tsx', 'utf8').match(/SIDEBAR_KEY = '([^']+)'/)![1]!;
  assert.match(layout, /<body className="[^"]*\bsb-collapsed\b/);
  assert.ok(layout.includes(`getItem('${key}')==='1'`));
});
