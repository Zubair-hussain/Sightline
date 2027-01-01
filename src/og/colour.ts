/** Colour maths in OKLab, where equal steps look equal, and the palettes for the cards. */
type RGB = [number, number, number];
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const toLinear = (c: number) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const toGamma = (c: number) => (c <= 0.0031308 ? c * 12.92 : 1.055 * c ** (1 / 2.4) - 0.055);

function labToRgb(L: number, a: number, b: number): RGB {
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s, -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s];
}
const rgbToHex = (c: RGB) => `#${c.map((v) => Math.round(toGamma(clamp(v)) * 255).toString(16).padStart(2, '0')).join('')}`;
export const labToHex = (L: number, a: number, b: number) => rgbToHex(labToRgb(clamp(L), a, b));

export const hexToRgb = (hex: string): RGB => { const n = parseInt(hex.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255].map((v) => toLinear(v / 255)) as RGB; };
export function hexToLch(hex: string): { l: number; c: number; h: number } {
  const [r, g, b] = hexToRgb(hex);
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  const A = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s; const B = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
  return { l: 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, c: Math.hypot(A, B), h: (Math.atan2(B, A) * 180 / Math.PI + 360) % 360 };
}
/** A colour by lightness, strength and hue; the strength drops until screens can show it. */
export function lch(l: number, c: number, h: number): string {
  const r = h * Math.PI / 180;
  for (let k = c; ; k -= 0.006) {
    const rgb = labToRgb(l, Math.max(0, k) * Math.cos(r), Math.max(0, k) * Math.sin(r));
    if (k <= 0 || rgb.every((v) => v > -0.002 && v < 1.002)) return rgbToHex(rgb);
  }
}
const luminance = (hex: string) => { const [r, g, b] = hexToRgb(hex); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
export const contrast = (a: string, b: string) => { const [x, y] = [luminance(a), luminance(b)].sort((p, q) => q - p) as [number, number]; return (x + 0.05) / (y + 0.05); };
export const isHex = (s: unknown): s is string => typeof s === 'string' && /^#[0-9a-f]{6}$/i.test(s);

export interface Palette { dark: boolean; bg: string; bg2: string; ink: string; soft: string; a: string; b: string; c: string; line: string }

const HUES: Record<string, number> = {
  software: 262, ai: 292, finance: 158, health: 196, food: 48, travel: 228, sport: 28, education: 78, fashion: 352, music: 318,
  photo: 42, gaming: 288, nature: 145, science: 275, home: 62, business: 252, security: 242, cars: 22, pets: 55, shopping: 8,
};
const MOODS: Record<string, { dark: boolean; c: number; turn: number }> = {
  calm: { dark: false, c: 0.09, turn: 35 }, bold: { dark: true, c: 0.21, turn: 45 }, premium: { dark: true, c: 0.1, turn: 18 }, playful: { dark: false, c: 0.18, turn: 95 },
  serious: { dark: true, c: 0.1, turn: 25 }, futuristic: { dark: true, c: 0.2, turn: 70 }, warm: { dark: false, c: 0.14, turn: -35 }, natural: { dark: false, c: 0.12, turn: -40 },
};

/** The colours of one card. A colour that was asked for is used exactly as given. */
export function palette(topic: string, mood: string, asked: string | null, dark: boolean | null, variant: number): Palette {
  const m = MOODS[mood] ?? MOODS.calm!;
  const own = asked ? hexToLch(asked) : null;
  const grey = own !== null && own.c < 0.035;
  const h = own && !grey ? own.h : (HUES[topic] ?? 250) + (asked ? 0 : [0, 14, -16, 32][variant % 4]!);
  const c = own ? Math.max(own.c, grey ? 0 : 0.08) : m.c;
  const d = dark ?? (variant % 4 === 3 ? !m.dark : own && !grey ? own.l < 0.55 || m.dark : m.dark);
  const turn = own ? m.turn * 0.6 : m.turn;
  const tint = grey ? 0.004 : 1;
  const a = asked && isHex(asked) ? asked.toLowerCase() : lch(d ? 0.72 : 0.62, c, h);
  return d
    ? { dark: true, bg: lch(0.165, 0.032 * tint, h), bg2: lch(0.3, Math.min(0.1, c * 0.55) * tint, h + turn / 2), ink: lch(0.985, 0.006, h), soft: lch(0.83, 0.028 * tint, h), a, b: lch(0.64, c * 0.95, h + turn), c: lch(0.86, c * 0.7, h - turn / 2), line: lch(0.42, 0.05 * tint, h) }
    : { dark: false, bg: lch(0.978, 0.01 * tint, h), bg2: lch(0.91, Math.min(0.06, c * 0.45) * tint, h + turn / 2), ink: lch(0.21, 0.035 * tint, h), soft: lch(0.42, 0.035 * tint, h), a, b: lch(0.7, c * 0.95, h + turn), c: lch(0.8, c * 0.8, h - turn / 2), line: lch(0.85, 0.03 * tint, h) };
}
