/* The theme and layout cards in Settings. Every preview is drawn with the theme's own colours from styles.css. */
import { h, s } from './dom.js';
import { t, type Key } from './i18n.js';
import { LAYOUTS, resolveLayout, themesFor, type LayoutId } from './themes.js';

const NAMES: Partial<Record<string, Key>> = { system: 'settings.themeSystem', light: 'settings.themeLight', dark: 'settings.themeDark' };

const preview = (look: string) => h('span', { class: 'th-prev', 'data-look': look },
  h('i', { class: 'th-nav' }), h('i', { class: 'th-card' }, h('i', { class: 'th-line' }), h('i', { class: 'th-line short' }), h('i', { class: 'th-btn' })));

/** A group of picture cards. `pick` runs as soon as one is chosen, so the person sees the change at once. */
function cards<T extends string>(name: string, title: string, ids: readonly T[], current: T, label: (id: T) => string, picture: (id: T) => (HTMLElement | SVGElement)[], pick: (id: T) => void, note?: string): HTMLElement {
  return h('fieldset', { class: 'th-grid', id: `set-${name}` },
    h('legend', {}, title),
    ids.map((id) => {
      const radio = h('input', { type: 'radio', name, value: id, checked: id === current });
      radio.addEventListener('change', () => pick(id));
      return h('label', { class: 'th-card-label' }, radio,
        h('span', { class: `th-shot${id === 'system' ? ' th-both' : ''}`, 'aria-hidden': 'true' }, picture(id)),
        h('span', { class: 'th-name' }, label(id)));
    }),
    note ? h('p', { class: 'caption muted' }, note) : null);
}

export function themePicker(current: string, mac: boolean, pick: (theme: SL.Settings['theme']) => void): HTMLElement {
  const themes = themesFor(mac);
  const known = themes.find((id) => id === current) ?? 'system';
  return cards('theme', t('settings.theme'), themes, known, (id) => t(NAMES[id] ?? (`theme.${id}` as Key)),
    (id) => (id === 'system' ? [preview('light'), preview('dark')] : [preview(id)]), pick);
}

/** Only shown on a Mac. */
export function layoutPicker(current: string | undefined, pick: (layout: LayoutId) => void): HTMLElement {
  return cards('layout', t('layout.title'), Object.keys(LAYOUTS) as LayoutId[], resolveLayout(current, true), (id) => t(`layout.${id}` as Key),
    (id) => [s('svg', { viewBox: '0 0 80 50', class: 'ly-prev', preserveAspectRatio: 'none' },
      ...LAYOUTS[id].map(([x, y, width, height, part]) => s('rect', { x, y, width, height, rx: 1, class: `ly-${part}` })))],
    pick, t('theme.note'));
}
