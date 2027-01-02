/* The theme tour (--theme-tour --out=<folder>): goes through every theme and layout in the real window, checks them and
   takes pictures. The Mac has all of them; Windows and Linux have Light and Dark in the classic layout. The release and the Mac test run it on the packaged app, so a broken build is never published. */
import { app, nativeTheme, type BrowserWindow } from 'electron';
import * as fs from 'node:fs/promises';
import * as path from 'node:path';
import { WINDOW_THEMES } from './themes';

/** Runs in the page: what is wrong with the view on screen. An empty list means nothing overflows or is covered. */
function inspect(): string[] {
  const bad: string[] = [];
  const width = document.documentElement.clientWidth;
  const label = (el: Element) => `${el.tagName.toLowerCase()} "${(el.textContent ?? '').trim().slice(0, 24)}"`;
  const shown = (el: Element) => el.checkVisibility() && el.getBoundingClientRect().width > 0;
  /** The element is what you would click at its middle. */
  const onTop = (el: Element) => {
    const r = el.getBoundingClientRect();
    const hit = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2);
    return Boolean(hit && (el.contains(hit) || hit.contains(el)));
  };
  /** The menu lies over the words of any of these. A heading is as wide as its box, so the text itself is measured. */
  const underMenu = (selector: string) => {
    const menu = document.querySelector('.global-nav')!.getBoundingClientRect();
    for (const el of Array.from(document.querySelectorAll(selector))) {
      if (!shown(el)) continue;
      const range = document.createRange();
      range.selectNodeContents(el);
      const r = range.getBoundingClientRect();
      if (r.left < menu.right - 1 && r.right > menu.left + 1 && r.top < menu.bottom - 1 && r.bottom > menu.top + 1) bad.push(`${label(el)} is under the menu`);
    }
  };
  scrollTo(0, 0);
  if (document.documentElement.scrollWidth > width) bad.push(`the page is ${document.documentElement.scrollWidth - width}px too wide`);
  for (const el of Array.from(document.querySelectorAll('.global-nav button, .global-nav .brand, .global-nav a, h1, #subnav-action .btn'))) {
    if (!shown(el)) continue;
    const r = el.getBoundingClientRect();
    if (r.left < -1 || r.right > width + 1) bad.push(`${label(el)} is cut off at the side`);
    else if (r.top >= 0 && r.bottom <= innerHeight && !onTop(el)) bad.push(`${label(el)} is covered`);
  }
  for (const el of Array.from(document.querySelectorAll('#view .btn, #view .card, #view h2, #view .segmented, #view .checks'))) {
    const r = el.getBoundingClientRect();
    if (shown(el) && (r.left < -1 || r.right > width + 1)) bad.push(`${label(el)} is outside the page`);
  }
  underMenu('#view > .tile:first-child h1, #subnav-title, #subnav-action .btn');
  scrollTo(0, document.documentElement.scrollHeight);
  underMenu('.site-footer .legal > *, .site-footer .inner > p');
  scrollTo(0, 0);
  return bad;
}

/** A picture fails while the window is not drawn yet (just resized, covered by another window, or the graphics process is
    restarting, as it does on a Mac without a graphics card): draw it again and retry for ten seconds. */
export async function takePicture(w: BrowserWindow, file: string): Promise<void> {
  const end = Date.now() + 10_000;
  for (;;) {
    try {
      const picture = await w.webContents.capturePage(undefined, { stayHidden: false });
      if (picture.isEmpty()) throw new Error('empty picture');
      await fs.writeFile(file, picture.toPNG());
      return;
    } catch (e) {
      if (Date.now() > end) throw new Error(`no picture for ${path.basename(file)}: ${String(e)}`);
      w.webContents.invalidate();
      await new Promise((r) => setTimeout(r, 250));
    }
  }
}

export async function themeTour(w: BrowserWindow, outDir: string, getSettings: () => Promise<SL.Settings>, setSettings: (s: Partial<SL.Settings>) => Promise<SL.Settings>): Promise<void> {
  const js = (code: string) => w.webContents.executeJavaScript(code);
  const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
  const shot = (name: string) => takePicture(w, path.join(outDir, `${name}.png`));
  const open = (view: string) => js(`document.querySelector('.global-nav [data-go=${view}]').click()`);
  const choose = (group: string, id: string) => js(`document.querySelector('.global-nav [data-go=settings]').click(); document.querySelector('input[name=${group}][value="${id}"]').click()`);
  const mac = process.platform === 'darwin';
  const ids = Object.keys(WINDOW_THEMES).filter((id) => mac || id === 'light' || id === 'dark');
  const failures: string[] = [];
  const { theme, layout, language } = await getSettings();
  const size = w.getSize();
  let layouts: string[] = [];
  try {
    await fs.mkdir(outDir, { recursive: true });
    for (let i = 0; i < 60 && !(await js(`!!document.querySelector('dialog.terms-dialog[open], .search input')`)); i++) await wait(250);
    await wait(500);
    // Hidden for the pictures only: nothing is accepted here.
    await js(`document.querySelectorAll('dialog[open]').forEach((d) => { d.close(); d.remove(); })`);
    for (const id of ids) {
      const look = WINDOW_THEMES[id as keyof typeof WINDOW_THEMES];
      await choose('theme', id);
      await wait(350);
      const seen = await js(`(() => { const hex = (c) => '#' + c.match(/\\d+/g).slice(0, 3).map((n) => Number(n).toString(16).padStart(2, '0')).join('');
        return { look: document.documentElement.dataset.look, nav: hex(getComputedStyle(document.querySelector('.global-nav')).backgroundColor), canvas: hex(getComputedStyle(document.body).backgroundColor) }; })()`) as { look: string; nav: string; canvas: string };
      if (seen.look !== id || seen.nav !== look.nav || seen.canvas !== look.canvas) failures.push(`${id}: ${JSON.stringify(seen)}`);
      if (nativeTheme.themeSource !== look.mode) failures.push(`${id}: the system mode is ${nativeTheme.themeSource}`);
      await shot(`theme-${id}`);
    }
    // Two choices at the same moment must both be kept.
    if (mac) await js(`document.querySelector('.global-nav [data-go=settings]').click(); for (const c of ['input[name=theme][value=sand]', 'input[name=layout][value=dock]']) document.querySelector(c).click()`);
    await wait(400);
    const kept = await getSettings();
    if (mac && (kept.theme !== 'sand' || kept.layout !== 'dock')) failures.push(`quick choices: only ${kept.theme} and ${kept.layout} were saved`);
    const offered = await js(`['theme', 'layout'].map((n) => [...document.querySelectorAll('input[name=' + n + ']')].map((i) => i.value))`) as [string[], string[]];
    if (offered[0].length !== ids.length + 1 || (offered[1].length > 1) !== mac) failures.push(`offered on ${process.platform}: ${offered[0]} and ${offered[1]}`);
    layouts = mac ? offered[1] : ['classic'];
    const saved = Boolean(await js(`(async () => (await window.sightline.listHistory()).length)()`));
    // Every language on a phone-wide window, where long words fit worst. Windows is in English only.
    const setLang = (code: string) => js(`(() => { const s = document.getElementById('footer-lang'); s.value = '${code}'; s.dispatchEvent(new Event('change')); })()`);
    const codes = await js(`[...document.querySelectorAll('#footer-lang option')].map((o) => o.value).filter((c) => c !== 'auto')`) as string[];
    const windows = process.platform === 'win32';
    if (codes.length !== (windows ? 1 : 100)) failures.push(`${codes.length} languages on ${process.platform}`);
    w.setSize(390, 880);
    for (const code of windows ? [] : codes) {
      await setLang(code);
      for (let i = 0; i < 50 && await js('document.documentElement.lang') !== code; i++) await wait(40);
      await wait(40);
      if (await js('document.documentElement.lang') !== code) failures.push(`${code}: the app is not in this language`);
      for (const view of ['settings', 'home']) {
        await open(view);
        await wait(40);
        failures.push(...(await js(`(${inspect.toString()})()`) as string[]).map((p) => `${code}, ${view}, 390px: ${p}`));
      }
    }
    // Wide, laptop, narrow window and phone width, then a language written from right to left.
    for (const [width, lang] of [[1320, 'en'], [1000, 'en'], [700, 'en'], [390, 'en'], ...(windows ? [] : [[1320, 'ur'] as const])] as const) {
      w.setSize(width, 880);
      await setLang(lang);
      await wait(400);
      for (const [n, id] of layouts.entries()) {
        await choose('theme', ids[n % ids.length]!);
        if (mac) await choose('layout', id);
        for (const view of ['settings', 'home', 'tools', 'history', ...(saved ? ['report'] : [])]) {
          if (view === 'report') await js(`document.querySelector('#view .list .btn').click()`); else await open(view);
          await wait(view === 'report' ? 250 : 60);
          const problems = await js(`(${inspect.toString()})()`) as string[];
          failures.push(...problems.map((p) => `${id}, ${view}, ${width}px, ${lang}: ${p}`));
          if ((view === 'home' || view === 'report') && (width === 1320 || width === 390)) { await wait(150); await shot(`layout-${id}-${view}-${width}-${lang}`); }
        }
      }
    }
  } catch (e) {
    failures.push(String(e));
  }
  await setSettings({ theme, layout, language });
  w.setSize(size[0]!, size[1]!);
  const result = failures.length ? `FAILED\n${failures.join('\n')}` : `OK: ${ids.length} themes and ${layouts.length} layout${layouts.length === 1 ? '' : 's'} on ${process.platform} ${process.arch}`;
  console.log(result);
  await fs.writeFile(path.join(outDir, 'result.txt'), `${result}\n`);
  app.exit(failures.length ? 1 : 0);
}
