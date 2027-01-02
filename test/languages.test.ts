import { test } from 'node:test';
import assert from 'node:assert/strict';
import { LANGUAGES, languagesFor, isWindows, resolveLanguage } from '../renderer/src/i18n';
import { WORLD, WORLD_KEYS } from '../renderer/src/i18n-world';

test('there are 100 languages, each with its own code and name', () => {
  assert.equal(LANGUAGES.length, 100);
  assert.equal(new Set(LANGUAGES.map((l) => l.code)).size, 100);
  assert.equal(new Set(LANGUAGES.map((l) => l.name)).size, 100);
  for (const l of LANGUAGES) assert.equal(Intl.getCanonicalLocales(l.code)[0], l.code);
});

test('every added language has every everyday text', () => {
  for (const l of WORLD) {
    for (const key of WORLD_KEYS.flat()) assert.ok(l.dict[key]?.trim(), `${l.code} ${key}`);
    assert.match(l.dict['hero.placeholder']!, /(^|\s|[^a-z])apple\.com([^a-z.]|$)/, l.code);
    assert.ok(Object.values(l.dict).every((v) => v === v.trim() && !/undefined|[|#]/.test(v)), l.code);
  }
});

test('Mac and Linux have all languages, Windows only English', () => {
  assert.ok(isWindows('Mozilla/5.0 (Windows NT 10.0; Win64; x64)'));
  assert.ok(!isWindows('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)'));
  assert.ok(!isWindows('Mozilla/5.0 (X11; Linux x86_64)'));
  assert.deepEqual(languagesFor(true).map((l) => l.code), ['en']);
  assert.equal(languagesFor(false).length, 100);
  assert.equal(languagesFor(false)[0]!.code, 'en');
  assert.equal(resolveLanguage('ur', 'ur-PK', true), 'en');
  assert.equal(resolveLanguage('ur', 'en-US', false), 'ur');
});

test('the computer\'s own language is recognised', () => {
  for (const [locale, code] of [['nl-BE', 'nl'], ['zh-TW', 'zh-TW'], ['zh-Hant-HK', 'zh-TW'], ['zh-CN', 'zh'], ['nb-NO', 'no'], ['tl', 'fil'], ['iw-IL', 'he'], ['pt_BR', 'pt'], ['tlh', 'en']] as const) {
    assert.equal(resolveLanguage('auto', locale, false), code, locale);
  }
});
