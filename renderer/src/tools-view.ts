import { append, clear, h, icon } from './dom.js';
import { t, type Key } from './i18n.js';

type Api = typeof window.sightline;
const SITE = 'https://sightaud.com';

/** Tools that need Google sign-in, a server or a sign-up form stay on the website. */
const ON_WEBSITE: [string, string, Key, string][] = [
  ['chart', 'Impression check', 'tl.imp', 'https://search-lab.sightaud.com'],
  ['news', 'Ranking Intelligence', 'tl.rank', `${SITE}/tools/ranking-intelligence`],
  ['search', 'Google indexing', 'tl.index', 'https://search-lab.sightaud.com/google-indexing'],
  ['mail', 'Weekly report', 'tl.weekly', `${SITE}/weekly-report`],
  ['package', 'Package', 'tl.package', `${SITE}/package`],
];

export const page = (...children: Parameters<typeof append>[1]) => h('section', { class: 'tile tile-parchment', style: 'min-height:70vh' }, h('div', { class: 'inner' }, children));

/** The localhost checker is for the Mac and Linux app. */
export function toolsView(localhost: boolean): HTMLElement {
  const own = (go: string, ic: string, title: Key, text: Key) => h('button', { class: 'card tool-card', type: 'button', 'data-go': go }, icon(ic), h('strong', {}, t(title)), h('small', {}, t(text)));
  return page(
    h('h1', { class: 'hero-display' }, t('nav.tools')),
    h('p', { class: 'lead', style: 'margin-bottom:40px' }, t('tl.lead')),
    h('div', { class: 'tool-grid' },
      localhost ? own('local', 'website', 'lc.title', 'lc.lead') : null,
      own('og', 'image', 'og.title', 'og.lead'),
      own('sitemap', 'sitemap', 'sm.title', 'sm.lead'),
      ON_WEBSITE.map(([ic, name, text, href]) => h('a', { class: 'card tool-card', href, target: '_blank', rel: 'noopener' }, icon(ic), h('strong', {}, name), h('small', {}, t(text)), h('span', { class: 'fine muted' }, t('tl.browser')))),
    ),
  );
}

/** The page every tool shares: an address field, a status line and the result below it. `below` goes under the field. */
export function toolPage<T>(id: string, title: Key, lead: Key, button: Key, run: (url: string) => Promise<SL.ToolAnswer<T>>, show: (result: T) => Node[], placeholder = 'example.com', below: HTMLElement | null = null): HTMLElement {
  const input = h('input', { type: 'text', inputmode: 'url', autocomplete: 'url', spellcheck: 'false', placeholder, 'aria-label': t('fb.site'), maxlength: 300 });
  const send = h('button', { class: 'btn btn-primary btn-hero', type: 'submit' }, t(button));
  const status = h('p', { class: 'caption tool-status', role: 'status' });
  const out = h('div', { class: 'tool-out', id });
  const form = h('form', { class: 'search', role: 'search' }, h('label', { class: 'field' }, icon('search'), input), send);
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const url = input.value.trim();
    if (!url || send.disabled) { input.focus(); return; }
    send.disabled = true; clear(out); status.classList.remove('bad'); status.textContent = t('tl.busy');
    const answer = await run(url);
    send.disabled = false;
    status.textContent = answer.ok ? '' : answer.error;
    status.classList.toggle('bad', !answer.ok);
    if (answer.ok) append(out, show(answer.result));
  });
  return page(h('div', { class: 'tool' },
    h('p', { class: 'tool-back' }, h('button', { class: 'link-button', type: 'button', 'data-go': 'tools' }, `‹ ${t('nav.tools')}`)),
    h('h1', { class: 'hero-display' }, t(title)), h('p', { class: 'lead' }, t(lead)), form, below, status, out));
}

export const card = (title: string, ...children: Parameters<typeof append>[1]) => h('section', { class: 'card' }, h('h2', {}, title), children);
export const code = (text: string, wrap = false) => h('pre', { class: `code-box tool-code${wrap ? ' wrap' : ''}`, tabindex: 0 }, text);

export function copyButton(text: string): HTMLElement {
  const button = h('button', { class: 'btn btn-primary btn-small', type: 'button' }, t('tl.copy'));
  button.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(text); button.textContent = t('tl.copied'); } catch { button.textContent = t('tl.notCopied'); }
    setTimeout(() => { button.textContent = t('tl.copy'); }, 1800);
  });
  return button;
}
export const headed = (title: string, actions: HTMLElement[], ...children: Parameters<typeof append>[1]) => h('section', { class: 'card' }, h('div', { class: 'tool-head' }, h('h2', {}, title), h('span', {}, actions)), children);

// ---------- Open Graph checker ----------
const cut = (s: string, n: number) => (s.length > n ? `${s.slice(0, n - 1).trimEnd()}…` : s);

function picture(r: SL.LinkPreview): HTMLElement {
  const none = () => h('div', { class: 'pv-img pv-none' }, t('og.noImage'));
  if (!/^(https:\/\/|data:image\/)/i.test(r.image)) return none();
  const img = h('img', { class: 'pv-img', src: r.image, alt: r.imageAlt, referrerpolicy: 'no-referrer' });
  img.addEventListener('error', () => img.replaceWith(none()));
  return img;
}

export function previews(r: SL.LinkPreview): HTMLElement {
  const title = r.title || r.domain;
  const box = (name: string, cls: string, ...lines: (Node | string)[]) => h('figure', { class: 'pv' }, h('figcaption', {}, name), h('div', { class: `pv-box ${cls}`, dir: 'auto' }, picture(r), h('div', { class: 'pv-text' }, lines)));
  const strong = (n: number) => h('strong', {}, cut(title, n));
  const line = (s: string) => h('span', {}, s);
  return h('div', { class: 'pv-grid' },
    box('Facebook', '', line(r.domain.toUpperCase()), strong(88), line(cut(r.description, 110))),
    box('LinkedIn', '', strong(70), line(r.domain)),
    box('X (Twitter)', r.card === 'summary' ? 'pv-chat' : 'pv-x', strong(70)),
    box('WhatsApp, Slack, iMessage', 'pv-chat', strong(70), line(cut(r.description, 90)), line(r.domain)));
}

/** The single findings of a check, unless its text already says them. */
const findings = (c: SL.Check) => (c.items.length && !c.detail.includes(c.items[0]) ? h('ul', { class: 'tool-items' }, c.items.slice(0, 12).map((i) => h('li', {}, i))) : null);
export const toFix = (problems: SL.Check[]): HTMLElement => card(t('og.fix'), h('ul', { class: 'tool-list' }, problems.map((c) => h('li', {}, icon(c.status, `status-icon ${c.status}`),
  h('div', { dir: 'auto' }, h('strong', {}, c.title), c.detail ? h('p', {}, c.detail) : null, findings(c), c.fix ? h('p', {}, c.fix) : null)))));
export const alreadyRight = (passed: SL.Check[]): HTMLElement => card(t('tl.passed'), h('ul', { class: 'tool-list' }, passed.map((c) => h('li', {}, icon('pass', 'status-icon pass'), h('span', { dir: 'auto' }, c.title)))));
export const tagCards = (r: SL.LinkPreview): (HTMLElement | null)[] => [
  headed(t('og.tags'), [copyButton(r.snippet)], code(r.snippet)),
  r.tags.length ? card(t('og.found'), h('table', { class: 'tool-tags' }, h('tbody', {}, r.tags.map((x) => h('tr', {}, h('th', { scope: 'row' }, x.name), h('td', {}, x.value)))))) : null,
];

export const ogView = (api: Api): HTMLElement => toolPage('og-out', 'og.title', 'og.lead', 'og.run', (url) => api.checkPreview(url), (r) => {
  const problems = r.checks.filter((c) => c.status !== 'pass');
  const passed = r.checks.filter((c) => c.status === 'pass');
  const made = [r.stack.platform.name, r.stack.theme?.name, ...r.stack.builtWith].filter(Boolean).join(' · ');
  return [
    card(problems.length ? `${r.score}/100` : t('og.good'), h('p', { class: 'muted', style: 'margin:0;overflow-wrap:anywhere' }, r.url), h('p', { style: 'margin:8px 0 0' }, `${t('tl.built')}: ${made}`)),
    card(t('og.look'), previews(r)),
    problems.length ? toFix(problems) : null,
    passed.length ? alreadyRight(passed) : null,
    ...tagCards(r),
  ].filter((x) => x !== null);
});

// ---------- Sitemap generator ----------
function tree(nodes: SL.SiteTree[], depth = 0): HTMLElement {
  const shown = nodes.slice(0, depth ? 8 : 40);
  return h('ul', { class: depth ? '' : 'tool-tree' },
    shown.map((n) => h('li', {}, n.path, h('span', { class: 'badge' }, n.count), depth < 2 && n.children.length ? tree(n.children, depth + 1) : null)),
    nodes.length > shown.length ? h('li', { class: 'muted' }, `+${nodes.length - shown.length}`) : null);
}

function saveButton(xml: string): HTMLElement {
  const button = h('button', { class: 'btn btn-secondary btn-small', type: 'button' }, t('sm.save'));
  button.addEventListener('click', () => {
    const href = URL.createObjectURL(new Blob([xml], { type: 'application/xml' }));
    h('a', { href, download: 'sitemap.xml' }).click();
    setTimeout(() => URL.revokeObjectURL(href), 60_000);
  });
  return button;
}

export const sitemapView = (api: Api): HTMLElement => toolPage('sm-out', 'sm.title', 'sm.lead', 'sm.run', (url) => api.makeSitemap(url), (r) => {
  const lines = r.sitemap.xml.split('\n');
  return [
    card(`${t('tl.built')}: ${r.platform.name}`, h('ul', { class: 'tool-list' }, r.behaviours.map((b) => h('li', {}, icon(b.status, `status-icon ${b.status}`), h('span', { dir: 'auto' }, b.text))))),
    card(`${t('sm.tree')} (${r.discovered})`, tree(r.tree[0]?.children ?? [])),
    headed('sitemap.xml', [saveButton(r.sitemap.xml), copyButton(r.sitemap.xml)], code(lines.slice(0, 40).join('\n') + (lines.length > 40 ? '\n…' : '')),
      r.sitemap.skipped.length ? h('p', { class: 'fine muted' }, `${t('sm.skipped')}: ${r.sitemap.skipped.length} (${[...new Set(r.sitemap.skipped.map((s) => s.reason))].join(', ')})`) : null),
    card(t('sm.setup').replace('{a}', r.setup.title), h('ol', {}, r.setup.steps.map((s) => h('li', { dir: 'auto' }, s))), r.setup.code ? code(r.setup.code.text) : null),
    headed(t('sm.prompt'), [copyButton(r.prompt)], code(r.prompt, true)),
  ];
});
