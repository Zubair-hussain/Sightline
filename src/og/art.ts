/** The drawn backgrounds. Each one fills the whole card and keeps its busiest part around (fx, fy). */
import type { Palette } from './colour.js';

export type Rng = () => number;
/** The same number always gives the same picture. */
export function rng(seed: number): Rng {
  let a = seed >>> 0;
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
export interface Stage { w: number; h: number; fx: number; fy: number; p: Palette; r: Rng; id: string }
const n = (v: number) => String(Math.round(v * 10) / 10);
const grad = (id: string, stops: [number, string, number][], attrs = 'x1="0" y1="0" x2="1" y2="1"') => `<linearGradient id="${id}" ${attrs}>${stops.map(([o, c, a]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`).join('')}</linearGradient>`;
const glow = (id: string, colour: string, alpha: number) => `<radialGradient id="${id}">${[0, 0.25, 0.5, 0.75, 1].map((o) => `<stop offset="${o}" stop-color="${colour}" stop-opacity="${n(alpha * (1 - o) ** 1.6 * 100)}%"/>`).join('')}</radialGradient>`;
/** A smooth line through points. */
function smooth(pts: [number, number][]): string {
  let d = `M${n(pts[0]![0])} ${n(pts[0]![1])}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const [a, b, c, e] = [pts[Math.max(0, i - 1)]!, pts[i]!, pts[i + 1]!, pts[Math.min(pts.length - 1, i + 2)]!];
    d += `C${n(b[0] + (c[0] - a[0]) / 6)} ${n(b[1] + (c[1] - a[1]) / 6)} ${n(c[0] - (e[0] - b[0]) / 6)} ${n(c[1] - (e[1] - b[1]) / 6)} ${n(c[0])} ${n(c[1])}`;
  }
  return d;
}
const base = (s: Stage) => `<defs>${grad(`${s.id}bg`, [[0, s.p.bg, 1], [1, s.p.bg2, 1]])}</defs><rect width="${s.w}" height="${s.h}" fill="url(#${s.id}bg)"/>`;

function aurora(s: Stage): string {
  const { w, h, p, r, id } = s; const m = Math.max(w, h);
  const blobs: [string, number, number, number][] = [[p.a, s.fx * w, s.fy * h - h * 0.1, 0.62], [p.b, s.fx * w + w * 0.2 * (r() - 0.2), h * (0.75 + r() * 0.3), 0.55], [p.c, w * (s.fx > 0.5 ? 0.98 : 0.02), h * r() * 0.3, 0.42], [p.b, w * (1 - s.fx) * 0.5, h * 1.1, 0.34]];
  return base(s) + `<defs>${blobs.map(([c], i) => glow(`${id}g${i}`, c, p.dark ? 0.85 : 0.75)).join('')}</defs>` + blobs.map(([, x, y, k], i) => `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(m * k)}" ry="${n(m * k * (0.6 + r() * 0.25))}" fill="url(#${id}g${i})" transform="rotate(${n(r() * 50 - 25)} ${n(x)} ${n(y)})"/>`).join('');
}
function ridges(s: Stage): string {
  const { w, h, p, r, id } = s; const sun = Math.min(w, h) * 0.17;
  let out = base(s) + `<defs>${glow(`${id}s`, p.c, 0.8)}</defs><circle cx="${n(s.fx * w)}" cy="${n(h * 0.34)}" r="${n(sun * 2.6)}" fill="url(#${id}s)"/><circle cx="${n(s.fx * w)}" cy="${n(h * 0.34)}" r="${n(sun)}" fill="${p.c}"/>`;
  const cols = [p.a, p.b, p.a, p.b]; const seen = p.dark ? [0.28, 0.42, 0.6, 0.85] : [0.28, 0.42, 0.62, 0.9];
  for (let k = 0; k < 4; k++) {
    const y0 = h * (0.52 + k * 0.125); const pts: [number, number][] = []; const steps = 9 + k * 2; const amp = h * (0.13 - k * 0.018);
    for (let i = -1; i <= steps + 1; i++) pts.push([w * i / steps, y0 + (i % 2 ? -1 : 1) * amp * (0.25 + r() * 0.75) * 0.5]);
    out += `<path d="${smooth(pts)}L${w * 1.2} ${h + 5}L${-w * 0.2} ${h + 5}Z" fill="${cols[k]}" fill-opacity="${seen[k]}"/>`;
  }
  return out;
}
function waves(s: Stage): string {
  const { w, h, p, r, id } = s; let out = base(s); const cols = [p.a, p.b, p.c]; const ph = r() * 6;
  for (let k = 0; k < 9; k++) {
    const up: [number, number][] = [], down: [number, number][] = [];
    for (let i = 0; i <= 10; i++) { const x = w * (i / 10) * 1.1 - w * 0.05; const y = h * (0.18 + k * 0.1) + Math.sin(i * 0.62 + ph + k * 0.42) * h * 0.13 + (i / 10 - s.fx) * h * 0.25; const t = h * (0.05 + 0.035 * Math.sin(i * 0.5 + k)); up.push([x, y - t]); down.unshift([x, y + t]); }
    out += `<defs>${grad(`${id}w${k}`, s.fx > 0.5 ? [[0, cols[k % 3]!, 0], [0.55, cols[k % 3]!, 0.35], [1, cols[k % 3]!, 0.95]] : [[0, cols[k % 3]!, 0.95], [0.45, cols[k % 3]!, 0.35], [1, cols[k % 3]!, 0]], 'x1="0" y1="0" x2="1" y2="0"')}</defs><path d="${smooth(up)}L${smooth(down).slice(1)}Z" fill="url(#${id}w${k})"/>`;
  }
  return out;
}
function orbits(s: Stage): string {
  const { w, h, p, r, id } = s; const x = s.fx * w, y = s.fy * h, m = Math.max(w, h);
  let out = base(s) + `<defs>${glow(`${id}c`, p.a, 0.7)}</defs><circle cx="${n(x)}" cy="${n(y)}" r="${n(m * 0.42)}" fill="url(#${id}c)"/>`;
  for (let k = 1; k <= 7; k++) {
    const R = m * 0.085 * k + m * 0.07; const t = r() * Math.PI * 2;
    out += `<circle cx="${n(x)}" cy="${n(y)}" r="${n(R)}" fill="none" stroke="${k % 2 ? p.a : p.b}" stroke-opacity="${n(Math.max(0.12, 0.6 - k * 0.06) * 10) }0%" stroke-width="${k % 3 ? 1.5 : 3}"${k % 3 === 1 ? ' stroke-dasharray="3 11"' : ''}/>`;
    if (k > 1) out += `<circle cx="${n(x + R * Math.cos(t))}" cy="${n(y + R * Math.sin(t))}" r="${n(5 + r() * 13)}" fill="${[p.a, p.b, p.c][k % 3]}"/>`;
  }
  for (let k = 0; k < 40; k++) out += `<circle cx="${n(r() * w)}" cy="${n(r() * h)}" r="${n(0.8 + r() * 1.6)}" fill="${p.ink}" fill-opacity="${n(1 + r() * 4)}0%"/>`;
  return out;
}
function blocks(s: Stage): string {
  const { w, h, p, r } = s; const cell = Math.min(w, h) / (w > h ? 4 : 5); const cols = [p.a, p.b, p.c, p.line, p.bg2]; let out = base(s);
  const nx = Math.ceil(w / cell), ny = Math.ceil(h / cell);
  for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) {
    const dx = (i + 0.5) * cell / w - s.fx, dy = ((j + 0.5) * cell / h - s.fy) * 0.8; const near = 1 - Math.hypot(dx, dy) * (w > h ? 1.75 : 1.35); if (r() > near + 0.25) continue;
    const x = i * cell, y = j * cell; const c = cols[Math.floor(r() * 4)]!, d = cols[Math.floor(r() * 5)]!; const q = Math.floor(r() * 4), kind = Math.floor(r() * 5);
    const g = `<g transform="translate(${n(x)} ${n(y)}) rotate(${q * 90} ${n(cell / 2)} ${n(cell / 2)})" fill-opacity="${n(Math.min(1, Math.max(0.16, near + 0.2)) * 100)}%">`;
    const e = n(cell), half = n(cell / 2);
    out += g + `<rect width="${e}" height="${e}" fill="${d}"/>` + [`<path d="M0 0H${e}A${e} ${e} 0 0 1 0 ${e}Z" fill="${c}"/>`, `<circle cx="${half}" cy="${half}" r="${n(cell * 0.36)}" fill="${c}"/>`, `<path d="M0 0H${e}L0 ${e}Z" fill="${c}"/>`, `<path d="M0 ${half}A${half} ${half} 0 0 1 ${e} ${half}Z" fill="${c}"/>`, `<rect width="${half}" height="${e}" fill="${c}"/>`][kind] + '</g>';
  }
  return out;
}
function rays(s: Stage): string {
  const { w, h, p, id } = s; const x = s.fx * w, y = s.fy * h, R = Math.hypot(w, h); let out = base(s) + `<defs>${glow(`${id}r`, p.c, 0.9)}<radialGradient id="${id}f" gradientUnits="userSpaceOnUse" cx="${n(x)}" cy="${n(y)}" r="${n(R * 0.75)}"><stop offset="0" stop-color="${p.a}" stop-opacity=".75"/><stop offset="1" stop-color="${p.b}" stop-opacity=".05"/></radialGradient></defs>`;
  const turn = s.r() * 0.3; let d = '';
  for (let k = 0; k < 18; k++) { const a = turn + k * Math.PI / 9, b = a + Math.PI / 18; d += `M${n(x)} ${n(y)}L${n(x + R * Math.cos(a))} ${n(y + R * Math.sin(a))}L${n(x + R * Math.cos(b))} ${n(y + R * Math.sin(b))}Z`; }
  return out + `<path d="${d}" fill="url(#${id}f)"/><circle cx="${n(x)}" cy="${n(y)}" r="${n(Math.min(w, h) * 0.62)}" fill="url(#${id}r)"/>`;
}
function contours(s: Stage): string {
  const { w, h, p, r } = s; let out = base(s); const a1 = r() * 6, a2 = r() * 6;
  for (let k = 14; k >= 1; k--) {
    const pts: [number, number][] = []; const R = Math.max(w, h) * 0.052 * k;
    for (let i = 0; i <= 26; i++) { const t = i / 26 * Math.PI * 2; const f = 1 + 0.16 * Math.sin(3 * t + a1 + k * 0.13) + 0.09 * Math.sin(5 * t + a2 - k * 0.2); pts.push([s.fx * w + R * f * Math.cos(t) * 1.15, s.fy * h + R * f * Math.sin(t)]); }
    out += `<path d="${smooth(pts)}" fill="${k % 2 ? p.a : p.b}" fill-opacity="${p.dark ? '7%' : '8%'}" stroke="${k % 3 ? p.a : p.c}" stroke-opacity="${n(Math.max(18, 85 - k * 5))}%" stroke-width="${k % 4 ? 1.4 : 2.6}"/>`;
  }
  return out;
}
function cubes(s: Stage): string {
  const { w, h, p, r } = s; let out = base(s); const u = Math.max(w, h) * 0.052; const dx = u * Math.sqrt(3) / 2;
  for (let j = -1; j * u * 1.5 < h + u * 2; j++) for (let i = -1; i * dx * 2 < w + dx * 2; i++) {
    const x = i * dx * 2 + (j % 2 ? dx : 0), y = j * u * 1.5; const near = 1 - Math.hypot(x / w - s.fx, (y / h - s.fy) * 0.7) * (w > h ? 1.9 : 1.5); if (r() > near + 0.22) continue;
    const o = n(Math.min(1, Math.max(0.14, near + 0.1)) * 100); const lift = r() < 0.22 ? u * 0.45 : 0; const Y = y - lift; const c = r() < 0.72 ? p.a : p.b;
    out += `<g opacity="${o}%"><path d="M${n(x)} ${n(Y - u)}L${n(x + dx)} ${n(Y - u / 2)}L${n(x)} ${n(Y)}L${n(x - dx)} ${n(Y - u / 2)}Z" fill="${p.c}"/><path d="M${n(x - dx)} ${n(Y - u / 2)}L${n(x)} ${n(Y)}V${n(y + u)}L${n(x - dx)} ${n(y + u / 2)}Z" fill="${c}"/><path d="M${n(x + dx)} ${n(Y - u / 2)}L${n(x)} ${n(Y)}V${n(y + u)}L${n(x + dx)} ${n(y + u / 2)}Z" fill="${c}"/><path d="M${n(x + dx)} ${n(Y - u / 2)}L${n(x)} ${n(Y)}V${n(y + u)}L${n(x + dx)} ${n(y + u / 2)}Z" fill="${p.dark ? p.bg : p.ink}" fill-opacity="38%"/></g>`;
  }
  return out;
}
function dots(s: Stage): string {
  const { w, h, p } = s; const g = Math.max(w, h) / 44; let A = '', B = ''; const ph = s.r() * 6;
  for (let j = 0; j * g < h + g; j++) for (let i = 0; i * g < w + g; i++) {
    const x = i * g + (j % 2 ? g / 2 : 0), y = j * g; const d = Math.hypot(x / w - s.fx, (y / h - s.fy) * (h / w) * 1.2); const v = Math.max(0, 1 - d * 1.75) * (0.72 + 0.28 * Math.sin(d * 26 - ph)); const R = v * g * 0.56; if (R < 0.7) continue;
    const c = `M${n(x - R)} ${n(y)}a${n(R)} ${n(R)} 0 1 0 ${n(R * 2)} 0a${n(R)} ${n(R)} 0 1 0 ${n(-R * 2)} 0`; if (d < 0.3) A += c; else B += c;
  }
  return base(s) + `<path d="${A}" fill="${p.a}"/><path d="${B}" fill="${p.b}" fill-opacity="75%"/>`;
}
function glass(s: Stage): string {
  const { w, h, p, r, id } = s; const m = Math.min(w, h); let out = aurora(s);
  for (let k = 0; k < 6; k++) {
    const W = m * (0.42 + r() * 0.4), H = W * (0.55 + r() * 0.5), x = s.fx * w - W / 2 + (r() - 0.5) * w * 0.34, y = s.fy * h - H / 2 + (r() - 0.5) * h * 0.6; const c = [p.a, p.b, p.c][k % 3]!;
    out += `<defs>${grad(`${id}p${k}`, [[0, c, p.dark ? 0.5 : 0.62], [1, c, 0.06]])}</defs><rect x="${n(x)}" y="${n(y)}" width="${n(W)}" height="${n(H)}" rx="${n(m * 0.05)}" fill="url(#${id}p${k})" stroke="${p.dark ? p.ink : '#ffffff'}" stroke-opacity="${p.dark ? 28 : 75}%" stroke-width="1.6" transform="rotate(${n(-14 + r() * 8)} ${n(s.fx * w)} ${n(s.fy * h)})"/>`;
  }
  return out;
}

export const STYLES = { aurora, ridges, waves, orbits, blocks, rays, contours, cubes, dots, glass };
export type StyleName = keyof typeof STYLES;

/** Which drawings suit a topic, best first. */
const SUITS: Record<string, StyleName[]> = {
  software: ['glass', 'cubes', 'aurora', 'dots'], ai: ['orbits', 'aurora', 'dots', 'glass'], finance: ['waves', 'glass', 'contours', 'cubes'], health: ['waves', 'aurora', 'contours', 'glass'],
  food: ['rays', 'blocks', 'aurora', 'dots'], travel: ['ridges', 'contours', 'waves', 'rays'], sport: ['rays', 'waves', 'dots', 'blocks'], education: ['blocks', 'dots', 'contours', 'rays'],
  fashion: ['aurora', 'waves', 'blocks', 'glass'], music: ['waves', 'orbits', 'dots', 'rays'], photo: ['blocks', 'aurora', 'rays', 'glass'], gaming: ['cubes', 'dots', 'orbits', 'rays'],
  nature: ['ridges', 'contours', 'waves', 'aurora'], science: ['orbits', 'dots', 'contours', 'aurora'], home: ['blocks', 'contours', 'aurora', 'cubes'], business: ['glass', 'blocks', 'waves', 'cubes'],
  security: ['cubes', 'dots', 'glass', 'orbits'], cars: ['waves', 'rays', 'ridges', 'dots'], pets: ['ridges', 'blocks', 'dots', 'aurora'], shopping: ['rays', 'glass', 'blocks', 'dots'],
};
export const styleFor = (topic: string, variant: number): StyleName => (SUITS[topic] ?? SUITS.business!)[variant % 4]!;
