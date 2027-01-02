import { append, clear, h, icon } from './dom.js';
import { t, type Key } from './i18n.js';
import { alreadyRight, card, code, previews, tagCards, toFix, toolPage } from './tools-view.js';

type Api = typeof window.sightline;
const KIND: Record<SL.BotView['kind'], Key> = { search: 'lc.search', ai: 'lc.ai', share: 'lc.share' };

const mark = (status: SL.Status, ...text: (string | Node)[]) => h('span', { class: 'lc-mark' }, icon(status, `status-icon ${status}`), h('span', {}, text));

function botState(b: SL.BotView): HTMLElement {
  if (!b.allowed) return mark(b.kind === 'ai' ? 'warn' : 'fail', `${t('lc.blocked')} · ${t('lc.line').replace('{a}', String(b.line))}: `, h('bdi', { dir: 'ltr' }, b.rule));
  if (b.status !== 200) return mark('fail', b.status ? `HTTP ${b.status}` : t('lc.noAnswer'));
  if (b.noindex && b.kind === 'search') return mark('fail', t('lc.noindex'));
  return mark('pass', t('lc.allowed'));
}

const bots = (r: SL.LocalCheck) => card(t('lc.bots'), h('table', { class: 'tool-tags lc-table' }, (['search', 'ai', 'share'] as const).map((kind) => h('tbody', {},
  h('tr', {}, h('th', { class: 'lc-kind', colspan: 2, scope: 'rowgroup' }, t(KIND[kind]))),
  r.bots.filter((b) => b.kind === kind).map((b) => h('tr', {}, h('th', { scope: 'row' }, b.name), h('td', {}, botState(b))))))));

const addresses = (r: SL.LocalCheck) => card(t('lc.addresses'), h('ul', { class: 'tool-list' }, r.addresses.map((a) => h('li', {}, icon(a.status, `status-icon ${a.status}`),
  h('div', {}, h('strong', {}, a.where), h('p', { dir: 'ltr', class: 'lc-url' }, a.value || '—'), a.note ? h('p', { dir: 'auto' }, a.note) : null)))));

export function localView(api: Api): HTMLElement {
  const site = h('input', { id: 'lc-site', type: 'text', inputmode: 'url', spellcheck: 'false', placeholder: 'https://hello.com', maxlength: 300 });
  const running = h('div', { class: 'lc-running', role: 'status' });
  const below = h('div', { class: 'lc-below' }, h('label', { for: 'lc-site' }, t('lc.site')), site, running);

  const view = toolPage('lc-out', 'lc.title', 'lc.lead', 'lc.run', (url) => api.checkLocal(url, site.value.trim()), (r) => {
    const problems = r.checks.filter((c) => c.status !== 'pass');
    const made = [r.stack.platform.name, r.stack.theme?.name, ...r.stack.builtWith].filter(Boolean).join(' · ');
    return [
      card(problems.length ? `${r.score}/100` : t('lc.good'), h('p', { class: 'muted lc-url', dir: 'ltr' }, r.site ? `${r.url} → ${r.site}` : r.url), h('p', { style: 'margin:8px 0 0' }, `${t('tl.built')}: ${made}`)),
      card(t('og.look'), previews(r), r.picture ? h('p', { class: 'fine muted lc-url', dir: 'ltr' }, [r.picture.address, r.picture.width ? `${r.picture.width}×${r.picture.height}` : '', `${Math.max(1, Math.round(r.picture.bytes / 1024))} KB`].filter(Boolean).join(' · ')) : null),
      bots(r),
      r.addresses.length ? addresses(r) : null,
      // The addresses have a card of their own, so they are not listed twice.
      problems.length ? toFix(problems.map((c) => (c.id === 'local.addresses' ? { ...c, items: [] } : c))) : null,
      card('robots.txt', r.robots === null ? h('p', { style: 'margin:0' }, t('lc.noRobots')) : code(r.robots.split(/\r?\n/).map((line, i) => `${String(i + 1).padStart(3)}  ${line}`).join('\n'))),
      ...tagCards(r),
      alreadyRight(r.checks.filter((c) => c.status === 'pass')),
    ].filter((x) => x !== null);
  }, 'localhost:3000', below);

  const input = view.querySelector<HTMLInputElement>('form.search input')!;
  const form = view.querySelector<HTMLFormElement>('form.search')!;
  // The public address is part of the same form, so Enter works there too.
  site.addEventListener('keydown', (e) => { if (e.key === 'Enter') form.requestSubmit(); });
  void api.localServers().then((found) => {
    clear(running);
    if (!found.length) { running.textContent = t('lc.none'); return; }
    append(running, [h('span', {}, `${t('lc.running')}:`), ...found.map((s) => {
      const address = s.url.replace(/^http:\/\//, '').replace(/\/$/, '');
      const button = h('button', { class: 'btn btn-secondary btn-small', type: 'button' }, s.title ? `${address} · ${s.title}` : address);
      button.addEventListener('click', () => { input.value = address; form.requestSubmit(); });
      return button;
    })]);
  });
  return view;
}
