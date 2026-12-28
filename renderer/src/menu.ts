import { h, icon } from './dom.js';
import { t, type Key } from './i18n.js';

const PAGES: [string, Key, string][] = [
  ['home', 'nav.audit', 'search'], ['tools', 'nav.tools', 'package'], ['history', 'nav.history', 'history'], ['settings', 'nav.settings', 'settings'],
  ['whatsnew', 'nav.whatsnew', 'news'], ['feedback', 'fb.title', 'feedback'],
];
/** A label that follows the language setting. */
const label = (key: Key, cls = '') => h('span', { class: cls, 'data-i18n': key }, t(key));

/** Web app only: the three-line button and the sidebar with every page and tool. A native dialog keeps the keyboard focus inside and closes on Escape. */
export function initMenu(): void {
  const bar = document.querySelector<HTMLElement>('.global-nav')!;
  const close = h('button', { class: 'am-icon', type: 'button' }, icon('close'), label('nav.close', 'sr-only'));
  const tools = [...bar.querySelectorAll<HTMLAnchorElement>('.nav-tools')];
  for (const a of tools) { a.className = 'am-item'; a.prepend(icon(a.dataset.icon ?? 'website')); }

  const menu = h('dialog', { class: 'app-menu', id: 'app-menu', 'aria-labelledby': 'app-menu-title' },
    h('div', { class: 'am-head' },
      h('span', { class: 'am-brand' }, h('img', { src: 'assets/logo.svg', alt: '' }), 'Sightline'),
      close),
    h('nav', { 'aria-labelledby': 'app-menu-title' },
      h('h2', { id: 'app-menu-title', 'data-i18n': 'nav.menu' }, t('nav.menu')),
      PAGES.map(([go, key, ic]) => h('button', { class: 'am-item', type: 'button', 'data-go': go }, icon(ic), label(key))),
      h('h2', { 'data-i18n': 'nav.tools' }, t('nav.tools')),
      tools),
    h('a', { class: 'btn btn-primary am-download', href: '/#download', target: '_top', 'data-i18n': 'nav.download' }, t('nav.download')),
  );
  const open = h('button', { class: 'am-icon am-open', type: 'button', 'aria-haspopup': 'dialog', 'aria-controls': 'app-menu', 'aria-expanded': 'false' },
    icon('menu'), label('nav.menu', 'sr-only'));

  open.addEventListener('click', () => { menu.showModal(); open.setAttribute('aria-expanded', 'true'); });
  close.addEventListener('click', () => menu.close());
  menu.addEventListener('close', () => open.setAttribute('aria-expanded', 'false'));
  // A click on the dimmed page lands on the dialog itself; a click on an item lands on the item.
  menu.addEventListener('click', (e) => { if (e.target === menu || (e.target as Element).closest('.am-item, .am-download')) menu.close(); });

  bar.prepend(open);
  document.body.append(menu);
}
