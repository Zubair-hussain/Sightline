import { h, s } from './dom.js';
import { t } from './i18n.js';
import { AGENTS, type Agent } from './agents.js';
import { aiReport, type PromptScope } from './ai-prompt.js';

function logo(a: Agent): SVGElement {
  return s('svg', { viewBox: '0 0 24 24', 'aria-hidden': 'true', style: `color:${a.color ?? 'currentColor'}` },
    ...a.paths.map((d) => s('path', { d, fill: 'currentColor', 'fill-rule': 'evenodd', 'clip-rule': 'evenodd' })));
}

async function copyText(text: string): Promise<boolean> {
  try { await navigator.clipboard.writeText(text); return true; } catch {
    const ta = h('textarea', { class: 'ai-offscreen' }, text);
    document.body.append(ta);
    ta.select();
    const ok = document.execCommand('copy');
    ta.remove();
    return ok;
  }
}

/** The finished report as text for an AI agent, with one button per agent. Nothing leaves the clipboard. */
export function renderAiReport(r: SL.Report): HTMLElement {
  let agent = AGENTS[0];
  let scope: PromptScope = 'problems';
  let timer = 0;
  const text = () => aiReport(r, { kind: agent.kind, scope });

  const box = h('pre', { class: 'ai-text', tabindex: '0', dir: 'ltr', 'aria-label': t('ai.title') });
  const status = h('p', { class: 'caption ai-status', role: 'status' });
  const main = h('button', { class: 'btn btn-primary', type: 'button' }, t('ai.copy'));
  const draw = () => { box.textContent = text(); status.textContent = ''; };

  const copy = async () => {
    const name = agent.name;
    const ok = await copyText(text());
    clearTimeout(timer);
    status.textContent = ok ? t('ai.copied').replace('{a}', name) : t('ai.failed');
    status.classList.toggle('bad', !ok);
    if (!ok) { getSelection()?.selectAllChildren(box); box.focus(); }
    main.textContent = ok ? t('settings.copied') : t('ai.copy');
    timer = window.setTimeout(() => { main.textContent = t('ai.copy'); if (ok) status.textContent = ''; }, 4000);
  };
  main.addEventListener('click', () => void copy());

  const agents = h('div', { class: 'ai-agents', role: 'group', 'aria-label': t('ai.title') }, AGENTS.map((a) => {
    const b = h('button', { class: 'chip', type: 'button', 'aria-pressed': String(a === agent) }, logo(a), a.name);
    b.addEventListener('click', () => {
      agent = a;
      agents.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      draw();
      void copy();
    });
    return b;
  }));

  const seg = h('div', { class: 'segmented', role: 'group' }, (['problems', 'full'] as PromptScope[]).map((v) => {
    const b = h('button', { type: 'button', 'aria-pressed': String(v === scope) }, t(v === 'problems' ? 'ai.problems' : 'ai.full'));
    b.addEventListener('click', () => {
      scope = v;
      seg.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      draw();
    });
    return b;
  }));
  draw();

  return h('section', { class: 'tile tile-light', id: 'ai-report' },
    h('div', { class: 'inner' },
      h('h2', { class: 'display-lg' }, t('ai.title')),
      h('p', { class: 'caption muted ai-lead' }, t('ai.lead')),
      agents,
      h('div', { class: 'ai-bar' }, seg, main),
      status,
      box,
      h('p', { class: 'fine muted ai-note' }, t('ai.note')),
    ),
  );
}
