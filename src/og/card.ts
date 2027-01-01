/** Puts a card together: background, picture, illustration, text and logo as separate layers. The text is never drawn by AI. */
import { palette, isHex, type Palette } from './colour.js';
import { STYLES, styleFor, rng, type StyleName } from './art.js';
import { motif, TOPICS } from './motifs.js';
import { read, type Reading } from './model.js';
import { fnv } from './features.js';

export const SIZES = { og: [1200, 630], x: [1600, 900], linkedin: [1200, 627], square: [1080, 1080], portrait: [1080, 1350], story: [1080, 1920], pinterest: [1000, 1500] } as const;
export type SizeName = keyof typeof SIZES;
export const LAYOUTS = ['left', 'right', 'center', 'poster', 'split', 'frame'] as const;
export type LayoutName = typeof LAYOUTS[number];

export interface CardRequest {
  title: string;
  subtitle?: string;
  /** Shown beside the logo, for example sightaud.com. */
  site?: string;
  /** What the picture should look like, in your own words. */
  prompt?: string;
  size?: SizeName;
  layout?: LayoutName;
  style?: StyleName;
  topic?: string;
  mood?: string;
  colour?: string;
  dark?: boolean;
  /** 0, 1, 2, 3 … each number is another design for the same words. */
  variant?: number;
  /** Pictures as data: addresses. */
  logo?: string;
  photo?: string;
  /** false hides the illustration, true always shows one. Without it, the illustration appears when the model is sure of the topic. */
  icon?: boolean;
  /** Size of the title: 1 is normal. */
  scale?: number;
  /** No background, for placing on something else. */
  transparent?: boolean;
}

/** Width of a text in pixels at a font size. The browser and the package each measure with the font they draw with. */
export type Measure = (text: string, size: number, bold: boolean) => number;
export interface TextLine { text: string; x: number; y: number; size: number; bold: boolean; fill: string; anchor: 'start' | 'middle' | 'end'; rtl: boolean }
export interface Card {
  width: number; height: number; topic: string; mood: string; style: StyleName; layout: LayoutName; palette: Palette; reading: Reading;
  /** Drawing under the photo, drawing over it, then the words and the logo. */
  under: string; over: string; texts: TextLine[];
  photo: string | null; logo: { href: string; x: number; y: number; size: number } | null;
  alt: string;
}

const esc = (s: string) => s.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
export const FONT = "Lexend, system-ui, -apple-system, 'Segoe UI', 'Noto Sans', 'Noto Sans Arabic', 'Noto Sans CJK SC', sans-serif";
const isRtl = (s: string) => /^[^\p{L}]*[\p{Script=Arabic}\p{Script=Hebrew}\p{Script=Syriac}\p{Script=Thaana}\p{Script=Nko}]/u.test(s);
const tidy = (s: string | undefined, max: number) => (s ?? '').replace(/\s+/g, ' ').trim().slice(0, max);
/** Only pictures that are inside the request: a card never loads anything from the internet. */
export const isPicture = (s: unknown): s is string => typeof s === 'string' && /^data:image\/(png|jpeg|webp|gif|svg\+xml);base64,[a-z0-9+/=]+$/i.test(s);

/** Scripts written without spaces may break between any two letters; the others only between words. */
function pieces(text: string): string[] {
  const out: string[] = [];
  for (const word of text.split(' ')) {
    const parts = /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Thai}\p{Script=Lao}\p{Script=Khmer}\p{Script=Myanmar}]/u.test(word)
      ? [...new Intl.Segmenter(undefined, { granularity: 'word' }).segment(word)].map((s) => s.segment).reduce<string[]>((a, s) => { if (/^[\p{P}]+$/u.test(s) && a.length) a[a.length - 1] += s; else a.push(s); return a; }, [])
      : [word];
    parts.forEach((s, i) => out.push(i === 0 && out.length ? ` ${s}` : s));
  }
  return out;
}
function wrap(text: string, size: number, bold: boolean, width: number, measure: Measure): string[] {
  const lines: string[] = []; let line = '';
  for (const piece of pieces(text)) {
    if (line && measure(line + piece, size, bold) > width) { lines.push(line); line = piece.trimStart(); } else line += piece;
    // A single word that is too long for the line is cut into lines of its own.
    while (measure(line, size, bold) > width && [...line].length > 1) { const letters = [...line]; let k = letters.length; while (k > 1 && measure(letters.slice(0, k).join(''), size, bold) > width) k--; lines.push(letters.slice(0, k).join('')); line = letters.slice(k).join(''); }
  }
  if (line) lines.push(line);
  return lines;
}
/** The biggest size at which the text fits. Prefers sizes that do not cut a word or leave one word alone on the last line. */
function fit(text: string, max: number, min: number, bold: boolean, width: number, height: number, lineHeight: number, maxLines: number, measure: Measure): { size: number; lines: string[] } {
  const longest = (size: number) => Math.max(...pieces(text).map((s) => measure(s.trim(), size, bold)));
  // A word that would only fit in tiny letters is cut instead.
  const cutOk = longest(max * 0.5) > width;
  for (let size = cutOk ? Math.round(max * 0.7) : max; size >= min; size -= 2) {
    const lines = wrap(text, size, bold, width, measure);
    if (lines.length <= maxLines && lines.length * size * lineHeight <= height && (cutOk || longest(size) <= width)) {
      if (!cutOk && lines.length > 1 && lines.length < 4 && size > min + 8) {
        // Even out the lines: the narrowest width that keeps the same number of lines.
        let lo = width * 0.55, hi = width; for (let i = 0; i < 9; i++) { const mid = (lo + hi) / 2; if (wrap(text, size, bold, mid, measure).length <= lines.length && longest(size) <= mid) hi = mid; else lo = mid; }
        return { size, lines: wrap(text, size, bold, hi, measure) };
      }
      return { size, lines };
    }
  }
  const lines = wrap(text, min, bold, width, measure); const keep = Math.max(1, Math.min(maxLines, Math.floor(height / (min * lineHeight))));
  if (lines.length <= keep) return { size: min, lines };
  const cut = lines.slice(0, keep); let last = cut[keep - 1]!;
  while (last && measure(`${last}…`, min, bold) > width) last = [...last].slice(0, -1).join('');
  cut[keep - 1] = `${last.trimEnd()}…`;
  return { size: min, lines: cut };
}

/** Below this the model is often wrong about the topic, and no illustration is better than a silly one. */
const SURE = 0.45;
const LAYOUT_ORDER: LayoutName[] = ['left', 'center', 'poster', 'split'];

export function makeCard(req: CardRequest, measure: Measure): Card {
  const title = tidy(req.title, 200) || 'Untitled'; const subtitle = tidy(req.subtitle, 260); const site = tidy(req.site, 60); const prompt = tidy(req.prompt, 400);
  const variant = Math.max(0, Math.floor(req.variant ?? 0)); const [w, h] = SIZES[req.size ?? 'og'] ?? SIZES.og; const tall = h >= w;
  const about = read(`${title} ${subtitle}`); const wish = prompt ? read(prompt) : null;
  const topic = req.topic && TOPICS.includes(req.topic) ? req.topic : about.topic;
  const mood = req.mood ?? (wish && wish.moodSure > 0.3 ? wish.mood : about.mood);
  const colour = isHex(req.colour) ? req.colour : wish?.colour ?? null;
  const photo = isPicture(req.photo) ? req.photo : null;
  const p = palette(topic, mood, colour, photo ? req.dark ?? true : req.dark ?? null, variant);
  const layout = req.layout && LAYOUTS.includes(req.layout) ? req.layout : photo ? (['left', 'poster', 'right', 'split'] as const)[variant % 4]! : LAYOUT_ORDER[variant % 4]!;
  const style = req.style && req.style in STYLES ? req.style : styleFor(topic, variant);
  const rtl = isRtl(title); const seed = fnv(`${title}|${variant}`); const id = `s${seed.toString(36)}`; const unit = Math.min(w, h) / 630; const pad = Math.round((tall ? 0.075 : 0.06) * w);
  // Languages written from right to left get the mirrored layout.
  const side = rtl && (layout === 'left' || layout === 'split' || layout === 'poster') ? 'right' : rtl && layout === 'right' ? 'left' : layout === 'right' ? 'right' : 'left';
  const middle = layout === 'center' || layout === 'frame'; const icon = !photo && (req.icon ?? (topic === req.topic || about.topicSure >= SURE));

  // Where the words go, and where the picture is busiest.
  const inset = layout === 'frame' ? Math.round(pad * 0.62) : 0; const edge = pad + inset * 0.55;
  let colW: number, fx: number, fy: number, iconAt: [number, number, number] | null;
  const top = edge, brandH = 46 * unit;
  if (tall) {
    colW = w - edge * 2; fx = 0.5; fy = layout === 'poster' ? 0.24 : 0.3; const s = Math.min(w * 0.42, h * 0.27); iconAt = [w / 2, h * (h / w > 1.5 ? 0.31 : 0.3), s];
  } else if (middle) {
    colW = w * 0.76 - inset; fx = 0.5; fy = 0.12; iconAt = [w / 2, edge + 62 * unit, 128 * unit];
  } else if (layout === 'poster') {
    colW = w * 0.8; fx = side === 'left' ? 0.8 : 0.2; fy = 0.25; iconAt = [w * fx, h * 0.29, 220 * unit];
  } else {
    colW = w * (layout === 'split' ? 0.5 : 0.52); fx = side === 'left' ? 0.79 : 0.21; fy = 0.5; iconAt = [w * fx, h * 0.49, (layout === 'split' ? 300 : 330) * unit];
  }
  if (!icon) { iconAt = null; if (!photo && !tall && !middle && layout !== 'split') colW = Math.max(colW, w * 0.62); }
  if (photo && !tall && !middle) colW = layout === 'poster' ? w * 0.8 : w * 0.5;

  const under = req.transparent ? '' : STYLES[style]({ w, h, fx, fy, p, r: rng(seed), id });
  // A veil of the background colour keeps the words readable on any drawing or photo.
  const veil = (stops: [number, number][], attrs: string) => `<defs><linearGradient id="${id}v" ${attrs}>${stops.map(([o, a]) => `<stop offset="${o}" stop-color="${p.bg}" stop-opacity="${a}"/>`).join('')}</linearGradient></defs><rect width="${w}" height="${h}" fill="url(#${id}v)"/>`;
  let over = '';
  if (!req.transparent) {
    const strong = photo ? 0.93 : 0.95;
    if (tall) over += veil([[0, photo ? 0.25 : 0], [0.4, photo ? 0.1 : 0.12], [0.62, strong], [1, strong]], 'x1="0" y1="0" x2="0" y2="1"');
    else if (middle) over += layout === 'frame'
      ? `<rect x="${inset}" y="${inset}" width="${w - inset * 2}" height="${h - inset * 2}" rx="${28 * unit}" fill="${p.bg}" fill-opacity="${photo ? 0.86 : 0.93}" stroke="${p.a}" stroke-opacity="35%" stroke-width="2"/>`
      : `<defs><radialGradient id="${id}v" gradientUnits="userSpaceOnUse" cx="${w / 2}" cy="${h * 0.58}" r="${w * 0.58}" gradientTransform="translate(0 ${h * 0.58 * 0.36}) scale(1 .64)"><stop offset="0" stop-color="${p.bg}" stop-opacity="${strong}"/><stop offset=".62" stop-color="${p.bg}" stop-opacity="${strong * 0.86}"/><stop offset="1" stop-color="${p.bg}" stop-opacity="${photo ? 0.45 : 0.12}"/></radialGradient></defs><rect width="${w}" height="${h}" fill="url(#${id}v)"/>`;
    else if (layout === 'poster') over += veil([[0, photo ? 0.35 : 0], [0.28, photo ? 0.12 : 0.1], [0.62, 0.86], [1, 0.97]], 'x1="0" y1="0" x2="0" y2="1"');
    else if (layout === 'split') over += `<rect x="${side === 'left' ? 0 : w * 0.42}" width="${w * 0.58}" height="${h}" fill="${p.bg}"/><rect x="${side === 'left' ? w * 0.58 : w * 0.42 - 6}" width="6" height="${h}" fill="${p.a}"/>`;
    else over += side === 'left' ? veil([[0, strong], [0.46, strong], [0.72, 0.2], [1, 0]], 'x1="0" y1="0" x2="1" y2="0"') : veil([[0, 0], [0.28, 0.2], [0.54, strong], [1, strong]], 'x1="0" y1="0" x2="1" y2="0"');
  }
  if (iconAt) over += motif(topic, p, ...iconAt, id);

  // The words.
  const texts: TextLine[] = []; const hasBrand = Boolean(site || isPicture(req.logo)); const scale = Math.min(1.5, Math.max(0.6, req.scale ?? 1));
  const anchor: TextLine['anchor'] = middle ? 'middle' : rtl ? 'end' : 'start';
  const x = middle ? w / 2 : tall ? (rtl ? w - edge : edge) : side === 'left' ? (rtl ? edge + colW : edge) : (rtl ? w - edge : w - edge - colW);
  const brandY = tall || !(layout === 'poster') ? h - edge : top + brandH * 0.7;
  const areaTop = tall ? (iconAt ? iconAt[1] + iconAt[2] * 0.62 : photo ? h * 0.5 : edge) : middle ? (iconAt ? iconAt[1] + iconAt[2] * 0.62 : edge) : layout === 'poster' ? h * (iconAt || photo ? 0.4 : 0.24) : edge;
  const areaBottom = layout === 'poster' && !tall ? h - edge : h - edge - (hasBrand ? brandH * 1.45 : 0); const room = areaBottom - areaTop;
  const maxTitle = (tall ? 100 : middle ? 74 : layout === 'poster' ? 84 : 76) * unit * scale;
  const t = fit(title, Math.round(maxTitle), Math.round(30 * unit), true, colW, room * (subtitle ? 0.7 : 0.96), 1.12, tall ? 6 : 5, measure);
  const titleH = t.lines.length * t.size * 1.12; const gap = subtitle ? t.size * 0.34 : 0;
  const subRoom = room - titleH - gap;
  const s = subtitle && subRoom > 26 * unit ? fit(subtitle, Math.round(Math.min((tall ? 38 : 30) * unit, t.size * 0.6)), Math.round(20 * unit), false, Math.min(colW, w * (tall ? 0.85 : 0.62)), subRoom, 1.38, tall ? 5 : 3, measure) : null;
  const total = titleH + (s ? gap + s.lines.length * s.size * 1.38 : 0);
  let y = layout === 'poster' && !tall ? areaBottom - total : tall ? areaTop + Math.max(0, (room - total) * 0.35) : areaTop + (room - total) / 2;
  for (const line of t.lines) { texts.push({ text: line, x, y: y + t.size * 0.9, size: t.size, bold: true, fill: p.ink, anchor, rtl }); y += t.size * 1.12; }
  y += gap;
  if (s) for (const line of s.lines) { texts.push({ text: line, x, y: y + s.size, size: s.size, bold: false, fill: p.soft, anchor, rtl: isRtl(subtitle) }); y += s.size * 1.38; }

  // Logo and site name.
  let logo: Card['logo'] = null; const siteSize = Math.round(24 * unit);
  if (hasBrand) {
    const lh = isPicture(req.logo) ? 44 * unit : 0; const sw = site ? measure(site, siteSize, true) : 0; const between = lh && site ? 14 * unit : 0; const full = lh + between + sw;
    const left = anchor === 'middle' ? x - full / 2 : anchor === 'end' ? x - full : x; const cy = layout === 'poster' && !tall ? brandY : brandY - lh * 0.5 + (lh ? 6 * unit : -4 * unit);
    if (lh) logo = { href: req.logo!, x: rtl ? left + full - lh : left, y: cy - lh / 2, size: lh };
    if (site) texts.push({ text: site, x: rtl ? left : left + lh + between, y: cy + siteSize * 0.36, size: siteSize, bold: true, fill: p.ink, anchor: 'start', rtl: false });
  }
  return { width: w, height: h, topic, mood, style, layout, palette: p, reading: about, under, over, texts, photo, logo, alt: `${title}${subtitle ? `. ${subtitle}` : ''}${site ? ` (${site})` : ''}`.slice(0, 200) };
}

/** The whole card as one SVG with named layers, so any drawing app can take it apart and the words stay editable. */
export function toSvg(card: Card, options: { fontCss?: string; words?: boolean; family?: (text: string) => string | null; outline?: (t: TextLine) => string | null } = {}): string {
  const { width: w, height: h } = card; const words = options.words !== false;
  // Lines written from right to left are held in place by invisible direction marks; not every drawing app knows "direction".
  const line = (t: TextLine) => options.outline?.(t) ?? `<text x="${Math.round(t.x * 10) / 10}" y="${Math.round(t.y * 10) / 10}" font-size="${t.size}" font-weight="${t.bold ? 600 : 400}" fill="${t.fill}" text-anchor="${t.anchor}"${options.family?.(t.text) ? ` font-family="${esc(options.family(t.text)!)}"` : ''}${t.bold && t.size > 40 ? ` letter-spacing="${(-t.size * 0.012).toFixed(2)}"` : ''}>${t.rtl ? `\u202b${esc(t.text)}\u202c` : esc(t.text)}</text>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(card.alt)}">${options.fontCss ? `<style>${options.fontCss}</style>` : ''}`
    + `<g id="background">${card.under}</g>`
    + (words && card.photo ? `<g id="picture"><image width="${w}" height="${h}" preserveAspectRatio="xMidYMid slice" xlink:href="${card.photo}"/></g>` : '')
    + `<g id="art">${card.over}</g>`
    + (words ? `<g id="words" font-family="${esc(FONT)}">${card.texts.map(line).join('')}</g>${card.logo ? `<g id="logo"><image x="${card.logo.x}" y="${card.logo.y}" width="${card.logo.size}" height="${card.logo.size}" xlink:href="${card.logo.href}"/></g>` : ''}` : '')
    + '</svg>';
}
