import { PATHS } from './Visuals';

const INK = '#0b3a8f';

/** Line-hatching fills in the style of a copper engraving; ids are prefixed so two art pieces can share a page. */
function Hatches({ p }: { p: string }) {
  return (
    <defs>
      <pattern id={`${p}-a`} width="4" height="4" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="4" stroke={INK} strokeWidth="1.1" /></pattern>
      <pattern id={`${p}-b`} width="3" height="3" patternUnits="userSpaceOnUse" patternTransform="rotate(-30)"><line x1="0" y1="0" x2="0" y2="3" stroke={INK} strokeWidth="0.9" /></pattern>
      <pattern id={`${p}-c`} width="6" height="6" patternUnits="userSpaceOnUse"><line x1="0" y1="0" x2="6" y2="0" stroke={INK} strokeWidth="0.9" /></pattern>
      <pattern id={`${p}-d`} width="2.6" height="2.6" patternUnits="userSpaceOnUse" patternTransform="rotate(60)"><line x1="0" y1="0" x2="0" y2="2.6" stroke={INK} strokeWidth="1" /></pattern>
    </defs>
  );
}

/** Engraved scene for the top of an inner page: a sun-and-hills landscape with a lighthouse and a medallion carrying the page's icon. */
export function HeroArt({ icon = 'search' }: { icon?: string }) {
  const d = PATHS[icon] ?? PATHS.search;
  return (
    <svg className="eng eng-hero" viewBox="0 0 560 380" role="img" aria-label="" aria-hidden="true" focusable="false">
      <Hatches p="eh" />
      {/* sun rays */}
      <g stroke={INK} strokeWidth="1" opacity=".55">
        {Array.from({ length: 36 }, (_, i) => { const a = (i / 36) * Math.PI * 2; return <line key={i} x1={300 + Math.cos(a) * 128} y1={150 + Math.sin(a) * 128} x2={300 + Math.cos(a) * (i % 2 ? 150 : 166)} y2={150 + Math.sin(a) * (i % 2 ? 150 : 166)} />; })}
      </g>
      {/* medallion */}
      <circle cx="300" cy="150" r="118" fill="url(#eh-d)" stroke={INK} strokeWidth="2" />
      <circle cx="300" cy="150" r="96" fill="#f5f6f8" stroke={INK} strokeWidth="2" />
      <circle cx="300" cy="150" r="88" fill="none" stroke={INK} strokeWidth="1" strokeDasharray="2 5" />
      <svg x="240" y="90" width="120" height="120" viewBox="0 0 24 24" fill="none" stroke={INK} strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"><path d={d} /></svg>
      {/* far hills */}
      <path d="M0 290 C70 240 130 250 190 276 C250 300 320 230 390 246 C450 258 500 270 560 244 V380 H0Z" fill="url(#eh-c)" stroke={INK} strokeWidth="1.6" />
      {/* near hills */}
      <path d="M0 330 C80 296 150 306 230 322 C310 338 400 292 470 306 C510 314 540 322 560 318 V380 H0Z" fill="url(#eh-a)" stroke={INK} strokeWidth="1.8" />
      <path d="M0 362 C120 342 240 356 340 350 C430 345 500 356 560 350 V380 H0Z" fill={INK} />
      {/* lighthouse */}
      <g transform="translate(76 168)">
        <path d="M22 0 L38 0 L44 40 L16 40Z" fill="#f5f6f8" stroke={INK} strokeWidth="1.8" />
        <rect x="19" y="-14" width="22" height="14" fill="url(#eh-b)" stroke={INK} strokeWidth="1.6" />
        <path d="M16 -14 L30 -30 L44 -14Z" fill={INK} />
        <path d="M16 40 L12 150 L48 150 L44 40Z" fill="url(#eh-c)" stroke={INK} strokeWidth="1.8" />
        <path d="M22 70 H38 M20 100 H40" stroke="#f5f6f8" strokeWidth="5" />
        <path d="M2 -6 L-60 -20 M58 -6 L120 -20" stroke={INK} strokeWidth="1" strokeDasharray="3 4" />
      </g>
      {/* small figure and grass */}
      <g fill={INK}>
        <circle cx="448" cy="296" r="4.5" /><path d="M443 302 h10 l3 20 h-16z" />
        {Array.from({ length: 16 }, (_, i) => <path key={i} d={`M${40 + i * 33} 366 q3 -14 6 0 q3 -10 6 0`} fill="none" stroke="#f5f6f8" strokeWidth="1.4" />)}
      </g>
    </svg>
  );
}

/** Engraved desert for the bottom of the footer: hatched mountains, rolling ground, grass tufts and a rider, in cream on the blue footer. */
export function FooterArt({ cream = '#f5f6f8', id = 'ef', className = 'eng-foot', rider = true }: { cream?: string; id?: string; className?: string; rider?: boolean }) {
  const ink = '#0b3a8f';
  const tufts = Array.from({ length: 70 }, (_, i) => {
    const x = 10 + i * 17.2 + ((i * 37) % 9);
    const y = 168 + ((i * 53) % 58);
    const h = 8 + ((i * 29) % 11);
    return <path key={i} d={`M${x} ${y} q-2 -${h} -5 -${h + 2} M${x} ${y} q0 -${h + 3} 1 -${h + 5} M${x} ${y} q2 -${h} 6 -${h + 1}`} />;
  });
  return (
    <svg className={`eng ${className}`} viewBox="0 0 1200 240" preserveAspectRatio="xMidYMax slice" aria-hidden="true" focusable="false">
      <defs>
        <pattern id={`${id}-a`} width="3.4" height="3.4" patternUnits="userSpaceOnUse" patternTransform="rotate(52)"><line x1="0" y1="0" x2="0" y2="3.4" stroke={ink} strokeWidth="1.1" /></pattern>
        <pattern id={`${id}-b`} width="2.8" height="2.8" patternUnits="userSpaceOnUse" patternTransform="rotate(-38)"><line x1="0" y1="0" x2="0" y2="2.8" stroke={ink} strokeWidth="0.9" /></pattern>
      </defs>
      {/* distant mountains */}
      <path d="M0 150 L70 118 L130 134 L210 96 L270 126 L350 104 L430 138 L520 70 L585 104 L650 88 L730 126 L810 98 L890 132 L960 112 L1040 138 L1110 108 L1200 140 V240 H0Z" fill={cream} />
      <path d="M520 70 L585 104 L560 150 L500 120Z M210 96 L270 126 L240 156 L190 128Z M810 98 L890 132 L860 160 L800 126Z M1110 108 L1200 140 V170 L1130 150Z" fill={`url(#${id}-a)`} />
      <path d="M0 150 L70 118 L130 134 L210 96 L270 126 L350 104 L430 138 L520 70 L585 104 L650 88 L730 126 L810 98 L890 132 L960 112 L1040 138 L1110 108 L1200 140" fill="none" stroke={ink} strokeWidth="1.4" />
      {/* ground */}
      <path d="M0 168 C150 150 280 176 440 166 C600 156 700 142 860 158 C1000 172 1100 158 1200 166 V240 H0Z" fill={cream} />
      <path d="M0 196 C180 178 330 206 520 196 C700 186 880 176 1200 194 V240 H0Z" fill={`url(#${id}-b)`} opacity=".55" />
      <path d="M0 214 C220 202 420 222 640 212 C860 204 1020 218 1200 208 V240 H0Z" fill={`url(#${id}-a)`} opacity=".5" />
      <g stroke={ink} strokeWidth="1.3" fill="none" strokeLinecap="round">{tufts}</g>
      {/* rider */}
      {rider && <g transform="translate(640 150)" fill={ink} stroke={ink} strokeLinejoin="round">
        <path d="M0 22 C6 14 26 12 36 16 L46 8 L52 12 L46 20 C50 26 46 30 40 28 L36 44 L30 44 L30 30 L14 30 L12 44 L6 44 L6 30 C2 30 -2 28 0 22Z" strokeWidth="1" />
        <path d="M-2 20 C-10 22 -12 30 -10 38" fill="none" strokeWidth="2" />
        <circle cx="24" cy="2" r="3.6" /><path d="M20 6 h8 l2 14 h-12z" /><path d="M16 -2 h16" strokeWidth="1.6" />
      </g>}
    </svg>
  );
}
