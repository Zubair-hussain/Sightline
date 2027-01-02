import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { LAYOUTS, LOOKS, isMac, resolveLayout, resolveTheme, themesFor } from '../renderer/src/themes';
import { THEMES_EN, THEME_NAMES } from '../renderer/src/i18n-themes';
import { WINDOW_THEMES, windowTheme } from '../src/electron/themes';

const css = readFileSync(path.join(__dirname, '..', '..', 'renderer', 'styles.css'), 'utf8').replace(/\r\n/g, '\n');

/** The colour variables of one rule in styles.css. */
function block(selector: string): Record<string, string> {
  const start = css.indexOf(`${selector}, .th-prev`);
  assert.ok(start >= 0, `styles.css has no ${selector}`);
  const body = css.slice(css.indexOf('{', start) + 1, css.indexOf('}', start));
  return Object.fromEntries([...body.matchAll(/(--[\w-]+):\s*([^;]+);/g)].map((m) => [m[1], m[2].trim()]));
}

const base = block(':root');
const palettes: Record<string, Record<string, string>> = { light: base, dark: { ...base, ...block(':root[data-theme="dark"]') } };
for (const [look, mode] of Object.entries(LOOKS)) palettes[look] = { ...palettes[mode], ...block(`:root[data-look="${look}"]`) };

const colour = (p: Record<string, string>, name: string): string => {
  const v = p[name];
  const ref = /^var\((--[\w-]+)\)$/.exec(v ?? '');
  return ref ? colour(p, ref[1]) : v;
};
const luminance = (hex: string) => {
  assert.match(hex, /^#[0-9a-f]{6}$/i);
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (a: string, b: string) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};

test('text, links, buttons and results are readable in every new theme', () => {
  const surfaces = ['--canvas', '--parchment', '--card', '--pearl'];
  const pairs: [string, string, number][] = [
    ...surfaces.flatMap((s) => ['--ink', '--ink-80', '--ink-48', '--primary'].map((c): [string, string, number] => [c, s, 4.5])),
    // Results always come with a sign and a word, so the colour itself needs the contrast of a graphic.
    ...surfaces.flatMap((s) => ['--good', '--warn', '--bad'].map((c): [string, string, number] => [c, s, 3])),
    ...['--tile-1', '--tile-2', '--tile-3'].flatMap((s) => ['--on-dark', '--body-muted', '--primary-on-dark'].map((c): [string, string, number] => [c, s, 4.5])),
    ['--btn-ink', '--btn', 4.5], ['--btn-ink', '--btn-hover', 4.5], ['--on-dark', '--nav', 7],
    ['--menu-dim', '--menu', 4.5], ['--on-dark', '--menu-on', 4.5], ['--primary-on-dark', '--menu-on', 3],
  ];
  const bad: string[] = [];
  for (const look of Object.keys(LOOKS)) {
    for (const [fg, bg, min] of pairs) {
      const c = contrast(colour(palettes[look], fg), colour(palettes[look], bg));
      if (c < min) bad.push(`${look}: ${fg} on ${bg} is ${c.toFixed(2)}, needs ${min}`);
    }
  }
  for (const bg of ['--canvas', '--parchment', '--card', '--tile-1']) {
    for (const fg of ['--ink', '--ink-80', '--ink-48', '--body-muted', '--primary']) {
      const c = contrast(colour(palettes.contrast, fg), colour(palettes.contrast, bg));
      if (c < 7) bad.push(`high contrast: ${fg} on ${bg} is ${c.toFixed(2)}, needs 7`);
    }
  }
  assert.deepEqual(bad, []);
});

test('every layout has its own styles and a drawing that fits', () => {
  const layouts = readFileSync(path.join(__dirname, '..', '..', 'renderer', 'layouts.css'), 'utf8');
  const styled = new Set([...layouts.matchAll(/data-layout="([\w-]+)"/g)].map((m) => m[1]));
  assert.deepEqual([...styled, 'classic'].sort(), Object.keys(LAYOUTS).sort());
  for (const [id, shapes] of Object.entries(LAYOUTS)) {
    for (const [x, y, w, h] of shapes) assert.ok(x >= 0 && y >= 0 && w > 0 && h > 0 && x + w <= 80.01 && y + h <= 50.01, `${id}: ${[x, y, w, h]}`);
  }
  assert.equal(resolveLayout('dock', true), 'dock');
  for (const odd of [undefined, 'constructor', 'sideways']) assert.equal(resolveLayout(odd, true), 'classic');
  // The installer and the web app only take the files they are told to.
  const root = path.join(__dirname, '..', '..');
  assert.ok(readFileSync(path.join(root, 'package.json'), 'utf8').includes('"renderer/layouts.css"'));
  assert.ok(readFileSync(path.join(root, 'web', 'scripts', 'prepare-app.mts'), 'utf8').includes("'layouts.css'"));
});

test('the window uses the same colours as the page', () => {
  assert.deepEqual(Object.keys(WINDOW_THEMES).sort(), themesFor(true).filter((id) => id !== 'system').sort());
  for (const [id, w] of Object.entries(WINDOW_THEMES)) {
    assert.equal(w.nav, colour(palettes[id], '--nav'), id);
    assert.equal(w.canvas, colour(palettes[id], '--canvas'), id);
    assert.equal(w.mode, resolveTheme(id, false, true).theme, id);
  }
});

test('a theme setting that is unknown or damaged follows the system', () => {
  assert.deepEqual(resolveTheme('system', true, true), { theme: 'dark', look: 'dark' });
  assert.deepEqual(resolveTheme('system', false, true), { theme: 'light', look: 'light' });
  assert.deepEqual(resolveTheme('crimson', false, true), { theme: 'dark', look: 'crimson' });
  for (const odd of ['neon', 'constructor', '']) {
    assert.deepEqual(resolveTheme(odd, true, true), { theme: 'dark', look: 'dark' });
    assert.equal(windowTheme(odd, true).mode, 'system');
  }
});

test('theme and layout names are translated in every language', () => {
  const keys = Object.keys(THEMES_EN).sort();
  assert.deepEqual([...Object.keys(LOOKS).map((id) => `theme.${id}`), ...Object.keys(LAYOUTS).map((id) => `layout.${id}`), 'layout.title', 'theme.note'].sort(), keys);
  assert.deepEqual(Object.keys(THEME_NAMES).sort(), ['ar', 'de', 'es', 'fr', 'hi', 'it', 'ja', 'ko', 'pt', 'ru', 'tr', 'ur', 'zh']);
  for (const [lang, names] of Object.entries(THEME_NAMES)) {
    assert.deepEqual(Object.keys(names).sort(), keys, lang);
    const shown = Object.values(names);
    assert.ok(shown.every(Boolean) && new Set(shown).size === shown.length, lang);
  }
});

test('the extra themes and layouts are only for the Mac', () => {
  const mac = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 Chrome/150.0.0.0 Safari/537.36';
  assert.ok(isMac(mac, 0));
  assert.ok(!isMac(mac, 5), 'an iPad calls itself a Mac');
  for (const ua of ['Mozilla/5.0 (Windows NT 10.0; Win64; x64)', 'Mozilla/5.0 (X11; Linux x86_64)', 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X)']) assert.ok(!isMac(ua, 0), ua);
  assert.deepEqual(themesFor(false), ['system', 'light', 'dark']);
  assert.equal(themesFor(true).length, Object.keys(LOOKS).length + 3);
  for (const id of Object.keys(LOOKS)) {
    assert.deepEqual(resolveTheme(id, true, false), { theme: 'dark', look: 'dark' }, id);
    assert.equal(windowTheme(id, false).mode, 'system', id);
  }
  assert.equal(windowTheme('dark', false).mode, 'dark');
  assert.equal(resolveLayout('dock', false), 'classic');
});

test('the scrollbar can be seen on every theme', () => {
  const grey = /--scroll: (#[0-9a-f]{6})/.exec(css)![1]!;
  for (const [id, p] of Object.entries(palettes)) for (const bg of ['--canvas', '--parchment', '--card', '--tile-1']) {
    const c = contrast(grey, colour(p, bg));
    assert.ok(c >= 2.8, `${id} ${bg}: ${c.toFixed(2)}`);
  }
});
