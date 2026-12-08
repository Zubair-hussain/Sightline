import { escapeHtml } from './validate.js';

interface Issue { category: string; title: string; detail: string; fix: string; status: 'fail' | 'warn'; weight: number }
export interface BuiltReport { subject: string; html: string; text: string; score: number | null; fails: number; warns: number }

const CAT: Record<string, string> = {
  seo: 'SEO', hreflang: 'Hreflang', links: 'Links', website: 'Website health', security: 'Security', secrets: 'Exposed secrets',
  cloudflare: 'Cloudflare', performance: 'Performance', lighthouse: 'Lighthouse', coverage: 'Code coverage', mobile: 'Mobile', memory: 'Memory',
};

/** The most useful problems first: failures before warnings, then by how much each check counts toward the score. */
export function topIssues(report: SL.Report, limit = 5): { issues: Issue[]; fails: number; warns: number } {
  const all: Issue[] = [];
  for (const [key, cat] of Object.entries(report.categories)) {
    for (const c of cat?.checks ?? []) {
      if (c.status !== 'fail' && c.status !== 'warn') continue;
      all.push({ category: CAT[key] ?? key, title: c.title, detail: c.detail ?? '', fix: c.fix ?? '', status: c.status, weight: c.weight ?? 1 });
    }
  }
  all.sort((a, b) => (a.status === b.status ? b.weight - a.weight : a.status === 'fail' ? -1 : 1));
  return { issues: all.slice(0, limit), fails: all.filter((i) => i.status === 'fail').length, warns: all.filter((i) => i.status === 'warn').length };
}

export function deltaText(score: number | null, previous: number | null): string {
  if (score == null) return 'No score this week.';
  if (previous == null) return 'This is your first report. Next week we will show what changed.';
  const d = score - previous;
  return d === 0 ? `Unchanged from last week (${previous}).` : `${d > 0 ? 'Up' : 'Down'} ${Math.abs(d)} point${Math.abs(d) === 1 ? '' : 's'} from last week (${previous}).`;
}

export function buildReport(opts: { name: string; site: string; report: SL.Report; previousScore: number | null; auditLink: string; unsubscribe: string }): BuiltReport {
  const { report } = opts;
  const { issues, fails, warns } = topIssues(report);
  const score = report.score;
  const delta = deltaText(score, opts.previousScore);
  const host = opts.site.replace(/^https?:\/\//, '');
  const cats = Object.entries(report.categories).filter(([, c]) => c?.score != null)
    .map(([k, c]) => ({ name: CAT[k] ?? k, score: c!.score as number }));

  const catHtml = cats.map((c) => `<td style="padding:6px 10px 6px 0;font-size:14px"><span style="color:#6e6e73">${escapeHtml(c.name)}</span><br><strong style="font-size:18px">${c.score}</strong></td>`).join('');
  const issueHtml = issues.length ? issues.map((i) => `<div style="border-top:1px solid #e5e5ea;padding:14px 0"><p style="margin:0 0 4px;font-size:15px"><strong>${escapeHtml(i.title)}</strong> <span style="font-size:12px;color:${i.status === 'fail' ? '#b3261e' : '#9a5b00'}">${i.status === 'fail' ? 'Fix first' : 'Worth fixing'} · ${escapeHtml(i.category)}</span></p>${i.detail ? `<p style="margin:0 0 4px;font-size:14px;color:#3a3a3c">${escapeHtml(i.detail)}</p>` : ''}${i.fix ? `<p style="margin:0;font-size:14px;color:#1d1d1f"><strong>How to fix:</strong> ${escapeHtml(i.fix)}</p>` : ''}</div>`).join('')
    : '<p style="font-size:15px">Nothing needs fixing this week.</p>';

  const html = `<!doctype html><html><body style="margin:0;background:#f5f5f7;font-family:-apple-system,Segoe UI,Helvetica,Arial,sans-serif;color:#1d1d1f">
<table role="presentation" width="100%"><tr><td align="center" style="padding:32px 16px"><table role="presentation" width="600" style="max-width:600px;background:#fff;border-radius:16px;padding:32px"><tr><td>
<p style="margin:0 0 20px;font-size:13px;letter-spacing:.08em;text-transform:uppercase;color:#6e6e73">Sightline weekly report</p>
<h1 style="margin:0 0 4px;font-size:24px">${escapeHtml(host)}</h1><p style="margin:0 0 20px;color:#6e6e73;font-size:14px">Hi ${escapeHtml(opts.name)}, here is this week's audit.</p>
<p style="margin:0;font-size:56px;font-weight:700;line-height:1">${score ?? '–'}<span style="font-size:20px;color:#6e6e73"> / 100</span></p>
<p style="margin:8px 0 20px;font-size:15px">${escapeHtml(delta)} ${fails} to fix first, ${warns} worth a look.</p>
<table role="presentation"><tr>${catHtml}</tr></table>
<h2 style="margin:28px 0 4px;font-size:18px">What to fix next</h2>${issueHtml}
<p style="margin:24px 0"><a href="${escapeHtml(opts.auditLink)}" style="background:#0071e3;color:#fff;text-decoration:none;padding:12px 22px;border-radius:980px;font-size:15px;display:inline-block">See the full audit</a></p>
<p style="margin:0;font-size:12px;color:#6e6e73">You get this because you asked for weekly reports on ${escapeHtml(host)}. <a href="${escapeHtml(opts.unsubscribe)}" style="color:#6e6e73">Unsubscribe</a>.</p>
</td></tr></table></td></tr></table></body></html>`;

  const text = [`Sightline weekly report for ${host}`, '', `Hi ${opts.name},`, '', `Score: ${score ?? 'n/a'} / 100. ${delta} ${fails} to fix first, ${warns} worth a look.`, '',
    ...(issues.length ? ['What to fix next:', ...issues.map((i, n) => `${n + 1}. ${i.title} (${i.category})${i.fix ? `\n   How to fix: ${i.fix}` : ''}`)] : ['Nothing needs fixing this week.']),
    '', `Full audit: ${opts.auditLink}`, '', `Unsubscribe: ${opts.unsubscribe}`, ''].join('\n');

  return { subject: `${host}: ${score ?? '–'}/100${opts.previousScore != null && score != null && score !== opts.previousScore ? ` (${score > opts.previousScore ? '+' : ''}${score - opts.previousScore})` : ''} · your weekly Sightline report`, html, text, score, fails, warns };
}
