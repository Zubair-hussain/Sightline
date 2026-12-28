import { h, icon } from './dom.js';
import { t, type Key } from './i18n.js';
import { FEEDBACK_KINDS, FEEDBACK_REPO, feedbackUrl, type FeedbackKind } from './feedback.js';

/** What the form starts with when it is opened from a check in a report. */
export interface FeedbackStart { kind?: FeedbackKind; check?: string; site?: string }

const ICONS: Record<FeedbackKind, string> = { bug: 'warn', wrong: 'fail', idea: 'idea', question: 'question' };

export function feedbackView(api: typeof window.sightline, info: SL.AppInfo, start: FeedbackStart = {}): HTMLElement {
  let kind: FeedbackKind = start.kind ?? 'bug';
  const message = h('textarea', { id: 'fb-message', rows: 6, maxlength: 3000, 'aria-describedby': 'fb-public' });
  const check = h('input', { id: 'fb-check', type: 'text', maxlength: 200, value: start.check ?? '' });
  const site = h('input', { id: 'fb-site', type: 'text', inputmode: 'url', maxlength: 300, placeholder: 'https://example.com', value: start.site ?? '' });
  const status = h('p', { class: 'caption fb-status', role: 'status' });

  const checkRow = h('div', { class: 'fb-field' }, h('label', { for: 'fb-check' }, t('fb.check')), check);
  const siteRow = h('div', { class: 'fb-field' }, h('label', { for: 'fb-site' }, t('fb.site')), site);
  const sync = () => { checkRow.hidden = kind !== 'wrong'; siteRow.hidden = kind !== 'wrong' && kind !== 'bug'; status.textContent = ''; };

  const kinds = h('fieldset', { class: 'fb-kinds' }, h('legend', { class: 'sr-only' }, t('fb.title')), FEEDBACK_KINDS.map((k) => {
    const radio = h('input', { type: 'radio', name: 'fb-kind', value: k, checked: k === kind });
    radio.addEventListener('change', () => { kind = k; sync(); });
    return h('label', { class: 'fb-kind' }, radio, icon(ICONS[k]), h('span', {}, h('strong', {}, t(`fb.${k}` as Key)), h('small', {}, t(`fb.${k}Hint` as Key))));
  }));

  const form = h('form', { class: 'card fb-form', novalidate: true },
    kinds,
    checkRow,
    siteRow,
    h('div', { class: 'fb-field' }, h('label', { for: 'fb-message' }, t('fb.message')), message),
    h('p', { class: 'fine muted', id: 'fb-public' }, t('fb.public')),
    h('div', { class: 'fb-send' }, h('button', { class: 'btn btn-primary', type: 'submit' }, t('fb.send')), status),
  );
  const say = (text: string, bad: boolean) => { status.textContent = text; status.classList.toggle('bad', bad); };
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!message.value.trim()) { say(t('fb.empty'), true); message.focus(); return; }
    const url = feedbackUrl({
      kind, message: message.value, source: info.web ? 'Web app' : `Desktop app (${info.platform})`, version: info.version,
      check: kind === 'wrong' ? check.value : '', site: siteRow.hidden ? '' : site.value,
    });
    if (!url) { say(t('fb.long'), true); message.focus(); return; }
    void api.openExternal(url);
    say(t('fb.opened'), false);
    status.append(' ', h('a', { href: url, target: '_blank', rel: 'noopener' }, 'GitHub'));
  });
  sync();

  return h('section', { class: 'tile tile-parchment', style: 'min-height:70vh' },
    h('div', { class: 'inner fb' },
      h('h1', { class: 'hero-display' }, t('fb.title')),
      h('p', { class: 'lead' }, t('fb.lead')),
      form,
      h('p', { class: 'fine muted fb-links' },
        h('a', { href: `${FEEDBACK_REPO}/blob/main/docs/ISSUES.md`, target: '_blank', rel: 'noopener' }, t('fb.known')), ' · ',
        h('a', { href: `${FEEDBACK_REPO}/security/advisories/new`, target: '_blank', rel: 'noopener' }, t('fb.security'))),
    ),
  );
}
