/** Inline illustrations and icons for the website. Drawn in SVG so they stay sharp, need no extra requests and follow the theme. */

export const PATHS: Record<string, string> = {
  gauge: 'M12 14l4-4M3.5 17a9 9 0 1117 0M12 3v2M4.2 8.2l1.4 1.4M19.8 8.2l-1.4 1.4',
  search: 'M11 4a7 7 0 100 14 7 7 0 000-14zM20 20l-4-4',
  pulse: 'M3 12h4l2-6 4 12 2-6h6',
  code: 'M8 7l-5 5 5 5M16 7l5 5-5 5M14 4l-4 16',
  link: 'M10 14a4 4 0 005.7 0l3-3a4 4 0 00-5.7-5.7l-1 1M14 10a4 4 0 00-5.7 0l-3 3a4 4 0 005.7 5.7l1-1',
  globe: 'M12 3a9 9 0 100 18 9 9 0 000-18zM3 12h18M12 3c2.5 2.7 3.8 5.7 3.8 9s-1.3 6.3-3.8 9c-2.5-2.7-3.8-5.7-3.8-9S9.5 5.7 12 3z',
  memory: 'M6 6h12v12H6zM9 9h6v6H9zM9 2v4M15 2v4M9 18v4M15 18v4M2 9h4M2 15h4M18 9h4M18 15h4',
  phone: 'M8 2h8a2 2 0 012 2v16a2 2 0 01-2 2H8a2 2 0 01-2-2V4a2 2 0 012-2zM11 18h2',
  shield: 'M12 3l8 3v6c0 4.5-3.4 8.3-8 9-4.6-.7-8-4.5-8-9V6zM9 12l2 2 4-4',
  cloud: 'M7 18a5 5 0 01-.6-10A6 6 0 0118 9a4.5 4.5 0 01-.5 9z',
  sitemap: 'M10 3h4v4h-4zM3 17h4v4H3zM10 17h4v4h-4zM17 17h4v4h-4zM12 7v5M5 17v-3h14v3M12 12v5',
  eye: 'M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12zM12 9a3 3 0 100 6 3 3 0 000-6z',
  chart: 'M4 20V10M10 20V4M16 20v-7M22 20H2',
  mail: 'M3 5h18v14H3zM3 6l9 7 9-7',
  type: 'M4 7V5h16v2M9 19h6M12 5v14',
  report: 'M6 2h9l5 5v15H6zM14 2v6h6M9 13h6M9 17h4',
  wrench: 'M14.7 6.3a4 4 0 00-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 005.4-5.4l-2.6 2.6-2.4-.6-.6-2.4z',
  monitor: 'M3 4h18v12H3zM8 20h8M12 16v4',
  terminal: 'M4 4h16v16H4zM8 9l3 3-3 3M13 15h3',
  book: 'M4 5a2 2 0 012-2h13v16H6a2 2 0 00-2 2zM4 19a2 2 0 012-2h13M9 7h6',
  lock: 'M6 11h12v10H6zM8 11V7a4 4 0 018 0v4M12 15v2',
  doc: 'M6 2h9l5 5v15H6zM14 2v6h6M9 13h6M9 17h6',
  pen: 'M4 20h4L19 9l-4-4L4 16zM14 6l4 4',
  share: 'M18 8a3 3 0 100-6 3 3 0 000 6zM6 15a3 3 0 100-6 3 3 0 000 6zM18 22a3 3 0 100-6 3 3 0 000 6zM8.6 13.5l6.8 4M15.4 6.5l-6.8 4',
  news: 'M4 5h13v14a2 2 0 002 2H6a2 2 0 01-2-2zM17 9h3v10a2 2 0 01-2 2M8 9h5M8 13h5M8 17h3',
  spark: 'M12 3l1.8 5.4L19 10l-5.2 1.6L12 17l-1.8-5.4L5 10l5.2-1.6zM19 17l.7 2 2 .7-2 .7-.7 2-.7-2-2-.7 2-.7z',
};

export function Glyph({ name, size = 24 }: { name: string; size?: number }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={PATHS[name] ?? PATHS.spark} />
    </svg>
  );
}

/** Which icon each audit uses on the feature cards. */
export const FEATURE_ICON: Record<string, string> = {
  'Lighthouse-style scores': 'gauge', SEO: 'search', 'Core Web Vitals': 'pulse', 'Code coverage': 'code', Links: 'link',
  Hreflang: 'globe', 'Memory leaks': 'memory', 'iPhone & iPad': 'phone', 'Website health': 'shield', 'Cloudflare & DNS': 'cloud',
};

const RING = 2 * Math.PI * 52;

/** A still of what a finished audit looks like: an overall score and the five web audits, each with its own bar. */
export function ReportPreview() {
  const rows: [string, number][] = [['SEO', 96], ['Links', 100], ['Website health', 88], ['Hreflang', 92], ['Cloudflare & DNS', 76]];
  const tone = (n: number) => (n >= 90 ? 'good' : n >= 50 ? 'warn' : 'bad');
  return (
    <div className="rp" aria-hidden="true">
      <div className="rp-bar"><i /><i /><i /><span>sightaud.com/app</span></div>
      <div className="rp-body">
        <div className="rp-score">
          <svg viewBox="0 0 120 120" width="132" height="132">
            <circle cx="60" cy="60" r="52" className="rp-track" />
            <circle cx="60" cy="60" r="52" className="rp-fill" strokeDasharray={RING} strokeDashoffset={RING * (1 - 0.9)} />
          </svg>
          <div><strong>90</strong><span>Overall</span></div>
        </div>
        <ul className="rp-rows">
          {rows.map(([name, n]) => (
            <li key={name}>
              <span>{name}</span>
              <b className={tone(n)}>{n}</b>
              <em><i className={tone(n)} style={{ width: `${n}%` }} /></em>
            </li>
          ))}
        </ul>
        <div className="rp-issue">
          <span className="rp-dot bad" />
          <div><strong>http:// does not redirect to https://</strong><p>Turn on Always Use HTTPS so every visitor and crawler gets the secure page.</p></div>
        </div>
      </div>
    </div>
  );
}

/** Small scenes for the three “how it works” steps. */
export function StepArt({ step }: { step: 1 | 2 | 3 }) {
  if (step === 1) return (
    <svg viewBox="0 0 240 120" className="step-art" aria-hidden="true">
      <rect x="20" y="40" width="200" height="40" rx="20" className="sa-field" />
      <text x="44" y="65" className="sa-text">yourwebsite.com</text>
      <rect x="160" y="46" width="54" height="28" rx="14" className="sa-btn" />
      <text x="187" y="65" textAnchor="middle" className="sa-btn-text">Audit</text>
      <path d="M150 92l10 18 4-8 8-2z" className="sa-cursor" />
    </svg>
  );
  if (step === 2) return (
    <svg viewBox="0 0 240 120" className="step-art" aria-hidden="true">
      {[['SEO', 96, 'good'], ['Links', 100, 'good'], ['Speed', 71, 'warn'], ['Security', 58, 'warn']].map(([l, n, t], i) => (
        <g key={String(l)} transform={`translate(24 ${18 + i * 24})`}>
          <text x="0" y="12" className="sa-label">{l}</text>
          <rect x="70" y="3" width="130" height="10" rx="5" className="sa-track" />
          <rect x="70" y="3" width={1.3 * Number(n)} height="10" rx="5" className={`sa-${t}`} />
        </g>
      ))}
    </svg>
  );
  return (
    <svg viewBox="0 0 240 120" className="step-art" aria-hidden="true">
      <rect x="24" y="18" width="192" height="84" rx="14" className="sa-field" />
      <circle cx="46" cy="42" r="8" className="sa-bad" />
      <rect x="62" y="36" width="120" height="10" rx="5" className="sa-ink" />
      <rect x="62" y="54" width="136" height="7" rx="3.5" className="sa-track" />
      <rect x="62" y="67" width="98" height="7" rx="3.5" className="sa-track" />
      <path d="M40 82l6 6 12-12" className="sa-check" />
      <text x="66" y="89" className="sa-label">Fixed: redirect added</text>
    </svg>
  );
}
