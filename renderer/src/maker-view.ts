/** The share picture maker (Mac and Linux). Cards are drawn right here in the page; only "Paint with Nano Banana 3" uses the internet. */
import { append, clear, h, icon } from './dom.js';
import { t, type Key } from './i18n.js';
import type { Card, CardRequest, SizeName } from './og/index.js';

type Api = typeof window.sightline;
type Og = typeof import('./og/index.js') & typeof import('./og/browser.js');
/** One finished picture. `painted` means the background came from Nano Banana 3. */
interface Step { req: CardRequest; painted: boolean }

const TRY = 'darker, bigger title, text in the middle, square, mountains, dark green, travel illustration';
const QUICK: [Key, string][] = [['mk.darker', 'darker'], ['mk.lighter', 'lighter'], ['mk.bigger', 'bigger title'], ['mk.middle', 'text in the middle'], ['mk.noIcon', 'no illustration']];
const CAN: Key[] = ['mk.can1', 'mk.can2', 'mk.can3', 'mk.can4', 'mk.can5', 'mk.can6', 'mk.can7', 'mk.can8'];
const SIZE_NAMES: Record<SizeName, string> = { og: 'Open Graph', x: 'X', linkedin: 'LinkedIn', square: 'Instagram', portrait: 'Instagram 4:5', story: 'Story', pinterest: 'Pinterest' };

const readFile = (file: File): Promise<string> => new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(String(r.result)); r.onerror = () => no(r.error); r.readAsDataURL(file); });
function save(blob: Blob, name: string): void {
  const href = URL.createObjectURL(blob);
  h('a', { href, download: name }).click();
  setTimeout(() => URL.revokeObjectURL(href), 60_000);
}

export function makerView(api: Api): HTMLElement {
  let og: Og | null = null; let measure: ReturnType<Og['browserMeasure']>;
  let steps: Step[] = [{ req: { title: t('mk.example'), site: 'hello.com', topic: 'photo' }, painted: false }]; let example = true; let at = 0; let card: Card | null = null; let turn = 0; let busy = false;
  const now = () => steps[at]!;

  // ---------- fields ----------
  const input = (label: Key, value: string, max: number, hint = '') => { const el = h('input', { type: 'text', value, maxlength: max, placeholder: hint, dir: 'auto' }) as HTMLInputElement; return { el, box: h('label', { class: 'fb-field' }, h('span', {}, t(label)), el) }; };
  const url = input('mk.page', '', 300, 'hello.com'); const title = input('mk.headline', now().req.title, 200); const sub = input('mk.sub', '', 260);
  const site = input('mk.site', now().req.site!, 60); const look = input('mk.look', '', 400, t('mk.lookHint'));
  const fill = h('button', { class: 'btn btn-secondary btn-small', type: 'button' }, t('mk.fill'));
  const size = h('select', {}, Object.entries(SIZE_NAMES).map(([k, name]) => h('option', { value: k }, name))) as HTMLSelectElement;
  const file = (label: Key, use: (data: string | undefined) => void, max: number, type: 'image/jpeg' | 'image/png') => {
    const el = h('input', { type: 'file', accept: 'image/png,image/jpeg,image/webp,image/svg+xml' }) as HTMLInputElement;
    el.addEventListener('change', async () => { try { use(el.files?.[0] ? await og!.shrink(await readFile(el.files[0]), max, type) : undefined); say(''); } catch (e) { say((e as Error).message, true); } });
    return h('label', { class: 'fb-field' }, h('span', {}, t(label)), el);
  };

  // ---------- picture ----------
  const canvas = h('canvas', { class: 'mk-canvas', role: 'img' }) as HTMLCanvasElement;
  const status = h('p', { class: 'caption tool-status', role: 'status' });
  const say = (text: string, bad = false) => { status.textContent = text; status.classList.toggle('bad', bad); };
  const designs = h('div', { class: 'mk-row' }); const earlier = h('div', { class: 'mk-row' }); const earlierBox = h('div', { hidden: true }, h('h3', {}, t('mk.history')), earlier);
  const thumb = async (req: CardRequest, label: string, on: boolean, pick: () => void) => {
    const c = h('canvas', {}) as HTMLCanvasElement; const b = h('button', { class: 'mk-thumb', type: 'button', 'aria-label': label, 'aria-pressed': String(on) }, c); b.addEventListener('click', pick);
    await og!.drawCard(c, og!.makeCard(req, measure)); return b;
  };
  async function draw(): Promise<void> {
    if (!og) return;
    const mine = ++turn; const { req } = now();
    card = og.makeCard(req, measure); await og.drawCard(canvas, card); if (mine !== turn) return;
    canvas.setAttribute('aria-label', card.alt);
    const first = Math.floor((req.variant ?? 0) / 4) * 4;
    const rows = await Promise.all([
      Promise.all([0, 1, 2, 3].map((i) => thumb({ ...req, variant: first + i, layout: undefined, style: undefined }, `${t('mk.pick')} ${first + i + 1}`, (req.variant ?? 0) === first + i && !req.layout && !req.style, () => go({ variant: first + i, layout: undefined, style: undefined })))),
      Promise.all(steps.slice(-6).map((s, i, all) => { const n = steps.length - all.length + i; return thumb(s.req, `${t('mk.history')} ${n + 1}`, n === at, () => { at = n; say(''); show(); void draw(); }); })),
    ]);
    if (mine !== turn) return;
    clear(designs); append(designs, rows[0]); clear(earlier); append(earlier, rows[1]); earlierBox.hidden = steps.length < 2;
  }
  /** Fields follow the chosen version, also after going back to an earlier one. */
  const show = () => { const { req } = now(); title.el.value = req.title; sub.el.value = req.subtitle ?? ''; site.el.value = req.site ?? ''; look.el.value = req.prompt ?? ''; size.value = req.size ?? 'og'; };
  /** A new version after the current one. Typing changes the current version instead of making one per letter. */
  function go(change: Partial<CardRequest>, painted = now().painted, typing = false): void {
    say('');
    const next = { req: { ...now().req, ...change }, painted };
    if (typing) steps[at] = next; else { steps = [...steps.slice(0, at + 1), next].slice(-30); at = steps.length - 1; }
    show(); void draw();
  }
  /** The example's illustration goes away with the first words of the person. */
  const fresh = (): Partial<CardRequest> => { const was = example; example = false; return was ? { topic: undefined } : {}; };
  let timer = 0; const typed = () => { clearTimeout(timer); timer = window.setTimeout(() => go({ ...fresh(), title: title.el.value, subtitle: sub.el.value || undefined, site: site.el.value || undefined, prompt: look.el.value || undefined }, undefined, true), 250); };
  for (const f of [title, sub, site, look]) f.el.addEventListener('input', typed);
  size.addEventListener('change', () => go({ size: size.value as SizeName }));

  fill.addEventListener('click', async () => {
    if (!url.el.value.trim() || busy) { url.el.focus(); return; }
    fill.disabled = true; say(t('tl.busy')); const a = await api.checkPreview(url.el.value.trim()); fill.disabled = false;
    if (!a.ok) { say(a.error, true); return; }
    const parts = a.result.title.split(/\s+[|·–—-]\s+/); say('');
    go({ ...fresh(), title: (parts.length > 1 && parts[0]!.length >= 12 ? parts[0]! : a.result.title) || a.result.domain, subtitle: a.result.description || undefined, site: a.result.domain });
  });

  // ---------- Nano Banana 3 ----------
  const ai = h('button', { class: 'btn btn-secondary', type: 'button' }, icon('news'), t('mk.ai')) as HTMLButtonElement;
  async function paint(change?: string): Promise<void> {
    if (busy || !og || !card) return;
    busy = true; ai.disabled = true; say(t('mk.painting'));
    try {
      const { req } = now(); const words = card.layout === 'right' ? 'right' : card.layout === 'center' || card.layout === 'frame' ? 'middle' : card.layout === 'poster' || card.height >= card.width ? 'bottom' : 'left';
      const a = await api.paintPicture({ title: req.title, prompt: req.prompt, size: req.size, words, colour: req.colour, ...(change && req.photo ? { change, picture: await og.shrink(req.photo, 1376) } : {}) });
      if (!a.ok) { say(a.error, true); return; }
      go({ photo: a.result.picture, layout: card.layout }, true); say(a.result.left === undefined ? '' : t('mk.left').replace('{n}', String(a.result.left)));
    } finally { busy = false; ai.disabled = false; }
  }
  ai.addEventListener('click', () => void paint());

  // ---------- changes in plain words ----------
  const words = h('input', { type: 'text', maxlength: 300, placeholder: t('mk.changeHint'), 'aria-label': t('mk.change') }) as HTMLInputElement;
  function change(text: string): boolean {
    if (!og || !text.trim()) return false;
    const e = og.edit(now().req, text);
    if (e.done.length) { say(''); go(e.request, now().painted && Boolean(e.request.photo)); return true; }
    if (now().painted) { void paint(text); return true; }
    say(t('mk.unknown').replace('{a}', TRY), true); return false;
  }
  const form = h('form', { class: 'search mk-change' }, h('label', { class: 'field' }, icon('idea'), words), h('button', { class: 'btn btn-primary btn-hero', type: 'submit' }, t('mk.apply')));
  form.addEventListener('submit', (e) => { e.preventDefault(); if (change(words.value)) words.value = ''; });
  const quick = h('div', { class: 'mk-quick' }, QUICK.map(([label, command]) => { const b = h('button', { class: 'chip', type: 'button' }, t(label)); b.addEventListener('click', () => change(command)); return b; }));

  const more = h('button', { class: 'btn btn-secondary btn-small', type: 'button' }, t('mk.another')); more.addEventListener('click', () => go({ variant: (Math.floor((now().req.variant ?? 0) / 4) + 1) * 4, layout: undefined, style: undefined }));
  const png = h('button', { class: 'btn btn-primary', type: 'button' }, t('mk.png')); png.addEventListener('click', () => canvas.toBlob((b) => { if (b) save(b, 'og-image.png'); }, 'image/png'));
  const svg = h('button', { class: 'btn btn-secondary', type: 'button' }, t('mk.svg')); svg.addEventListener('click', () => { if (og && card) save(new Blob([og.toSvg(card)], { type: 'image/svg+xml' }), 'og-image.svg'); });

  say(t('tl.busy'));
  void Promise.all([import('./og/index.js'), import('./og/browser.js')]).then(async ([a, b]) => { og = { ...a, ...b }; await og.fontsReady(); measure = og.browserMeasure(); say(''); await draw(); }).catch((e: Error) => say(e.message, true));

  return h('section', { class: 'tile tile-parchment', style: 'min-height:70vh' }, h('div', { class: 'inner' }, h('div', { class: 'mk' },
    h('p', { class: 'tool-back' }, h('button', { class: 'link-button', type: 'button', 'data-go': 'tools' }, `‹ ${t('nav.tools')}`)),
    h('h1', { class: 'hero-display' }, t('mk.title')), h('p', { class: 'lead' }, t('mk.lead')),
    h('div', { class: 'mk-grid' },
      h('div', { class: 'card mk-form' }, h('div', { class: 'mk-page' }, url.box, fill), title.box, sub.box, site.box, look.box,
        h('label', { class: 'fb-field' }, h('span', {}, t('mk.size')), size), file('mk.photo', (d) => go({ photo: d }, false), 1920, 'image/jpeg'), file('mk.logo', (d) => go({ logo: d }), 512, 'image/png')),
      h('div', { class: 'mk-main' }, h('div', { class: 'mk-stage' }, canvas), form, quick, status, h('div', { class: 'mk-actions' }, png, svg, ai), h('p', { class: 'fine muted' }, t('mk.aiNote')),
        h('div', { class: 'tool-head' }, h('h3', {}, t('mk.pick')), h('span', {}, more)), designs, earlierBox)),
    h('section', { class: 'card mk-can' }, h('h2', {}, t('mk.can')), h('ul', { class: 'tool-list' }, CAN.map((k) => h('li', {}, icon('pass', 'status-icon pass'), h('span', {}, t(k)))))))));
}
