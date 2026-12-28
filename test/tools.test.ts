import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { TOOLS, TOOLS_EN } from '../renderer/src/i18n-tools';

const root = path.join(__dirname, '..', '..');
const read = (f: string) => readFileSync(path.join(root, f), 'utf8');

test('the free tools are translated completely in every language', () => {
  const keys = Object.keys(TOOLS_EN).sort();
  assert.deepEqual(Object.keys(TOOLS).sort(), ['ar', 'de', 'es', 'fr', 'hi', 'it', 'ja', 'ko', 'pt', 'ru', 'tr', 'ur', 'zh']);
  for (const [lang, strings] of Object.entries(TOOLS)) {
    assert.deepEqual(Object.keys(strings).sort(), keys, lang);
    for (const [key, text] of Object.entries(strings)) assert.ok(text, `${lang} ${key}`);
    // A line in the wrong place would put these in another string.
    assert.ok(strings['sm.setup'].includes('{a}') && strings['og.tags'].includes('<head>') && strings['sm.lead'].includes('sitemap.xml'), lang);
  }
});

test('the home-screen and app icons exist in the size they claim', () => {
  for (const [app, dir] of [['web/public', 'web/public'], ['search-lab/public', 'search-lab/public']]) {
    const manifest = JSON.parse(read(`${app}/manifest.webmanifest`)) as { icons: { src: string; sizes: string; purpose: string }[] };
    assert.ok(manifest.icons.some((i) => i.purpose === 'maskable'));
    for (const icon of [...manifest.icons, { src: '/apple-touch-icon.png', sizes: '180x180' }]) {
      const file = readFileSync(path.join(root, dir, icon.src));
      assert.equal(`${file.readUInt32BE(16)}x${file.readUInt32BE(20)}`, icon.sizes, icon.src);
    }
    assert.ok(existsSync(path.join(root, dir, 'favicon.ico')));
  }
});
