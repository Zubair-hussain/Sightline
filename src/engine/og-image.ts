/** Makes share pictures (Open Graph images) as PNG files without a browser: for the command line, AI apps and scripts. */
import * as fs from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { makeCard, toSvg, type Card, type CardRequest, type Measure, type TextLine } from '../og';
import { readPreview } from './og-preview';
import { resolveBrand } from './brand';
import { loadPage } from './page';
import { normalizeInputUrl } from './util';

/** Beside out/ in the package and the app; the tests are compiled one folder deeper. */
const FONT_DIR = [path.join(__dirname, '..', '..', 'assets', 'og'), path.join(__dirname, '..', '..', '..', 'assets', 'og')].find((d) => existsSync(d)) ?? '';

// ---------- Fonts: just enough of the file format to know how wide a text is ----------
interface Face { file: string; family: string; data: Buffer; units: number; glyph(code: number): number; width(glyph: number): number }

/** The family name inside the font file, which the drawing library uses to find it. */
function familyOf(data: Buffer, at: number | undefined): string {
  if (at === undefined) return '';
  const texts = at + data.readUInt16BE(at + 4); let name = '';
  for (let i = 0; i < data.readUInt16BE(at + 2); i++) {
    const r = at + 6 + i * 12; const [platform, , language, id, length, offset] = [0, 2, 4, 6, 8, 10].map((o) => data.readUInt16BE(r + o)) as [number, number, number, number, number, number];
    if (platform !== 3 || (id !== 1 && id !== 16)) continue;
    const text = Buffer.from(data.subarray(texts + offset, texts + offset + length)).swap16().toString('utf16le');
    if (language === 0x409) return text; name ||= text;
  }
  return name;
}
function parseFace(file: string, data: Buffer): Face {
  const start = data.toString('latin1', 0, 4) === 'ttcf' ? data.readUInt32BE(12) : 0;
  const tables = new Map<string, number>();
  for (let i = 0; i < data.readUInt16BE(start + 4); i++) { const at = start + 12 + i * 16; tables.set(data.toString('latin1', at, at + 4), data.readUInt32BE(at + 8)); }
  const [head, hhea, hmtx, cmap] = ['head', 'hhea', 'hmtx', 'cmap'].map((t) => { const o = tables.get(t); if (o === undefined) throw new Error(`${path.basename(file)} is not a usable font`); return o; }) as [number, number, number, number];
  const wide = data.readUInt16BE(hhea + 34); let best = 0, kind = 0;
  for (let i = 0; i < data.readUInt16BE(cmap + 2); i++) { const at = cmap + data.readUInt32BE(cmap + 4 + i * 8 + 4); const f = data.readUInt16BE(at); if (f === 12 || (f === 4 && kind !== 12)) { best = at; kind = f; } }
  const glyph = (c: number): number => {
    if (kind === 12) { for (let i = 0, n = data.readUInt32BE(best + 12); i < n; i++) { const g = best + 16 + i * 12; if (c <= data.readUInt32BE(g + 4)) return c >= data.readUInt32BE(g) ? data.readUInt32BE(g + 8) + c - data.readUInt32BE(g) : 0; } return 0; }
    if (kind !== 4 || c > 0xffff) return 0;
    const seg = data.readUInt16BE(best + 6);
    for (let i = 0; i < seg; i += 2) if (c <= data.readUInt16BE(best + 14 + i)) {
      const from = data.readUInt16BE(best + 16 + seg + i); if (c < from) return 0;
      const delta = data.readUInt16BE(best + 16 + seg * 2 + i), at = best + 16 + seg * 3 + i, off = data.readUInt16BE(at);
      if (!off) return (c + delta) & 0xffff; const g = data.readUInt16BE(at + off + (c - from) * 2); return g ? (g + delta) & 0xffff : 0;
    }
    return 0;
  };
  return { file, family: familyOf(data, tables.get('name')), data, units: data.readUInt16BE(head + 18), glyph, width: (g) => data.readUInt16BE(hmtx + Math.min(g, wide - 1) * 4) };
}
const loadFace = async (file: string) => parseFace(file, await fs.readFile(file));

/** Fonts that come with each system, for writing that Lexend does not have (Arabic, Chinese, Hindi and so on). */
const SYSTEM_FONTS: Partial<Record<NodeJS.Platform, string[]>> = {
  darwin: ['/System/Library/Fonts/Supplemental/Arial Unicode.ttf', '/System/Library/Fonts/PingFang.ttc', '/System/Library/Fonts/Hiragino Sans GB.ttc', '/System/Library/Fonts/AppleSDGothicNeo.ttc', '/System/Library/Fonts/SFArabic.ttf', '/System/Library/Fonts/Helvetica.ttc', '/System/Library/Fonts/Kohinoor.ttc', '/System/Library/Fonts/KohinoorBangla.ttc'],
  win32: ['arial.ttf', 'segoeui.ttf', 'msyh.ttc', 'YuGothM.ttc', 'malgun.ttf', 'Nirmala.ttc', 'Nirmala.ttf', 'LeelawUI.ttf', 'ebrima.ttf', 'mmrtext.ttf', 'sylfaen.ttf'].map((f) => path.join(process.env.WINDIR || 'C:\\Windows', 'Fonts', f)),
};
async function linuxFonts(): Promise<string[]> {
  const out: string[] = [];
  for (const dir of ['/usr/share/fonts', '/usr/local/share/fonts', path.join(process.env.HOME || '/root', '.fonts'), path.join(process.env.HOME || '/root', '.local/share/fonts')]) {
    const files = await fs.readdir(dir, { recursive: true }).catch(() => [] as string[]);
    out.push(...files.filter((f) => /\.(ttf|otf|ttc)$/i.test(f) && /(noto|dejavu|droid|wqy|freesans|liberation)/i.test(f) && !/(bold|italic|mono|serif|black|thin|light|condensed|emoji)/i.test(path.basename(f))).map((f) => path.join(dir, f)));
  }
  return out.slice(0, 400);
}

let own: Promise<[Face, Face]> | null = null;
/** The faces needed for these words. Says which letters are missing instead of drawing empty boxes. */
async function facesFor(words: string, extra: string[]): Promise<Face[]> {
  own ??= Promise.all([loadFace(path.join(FONT_DIR, 'Lexend-Regular.ttf')), loadFace(path.join(FONT_DIR, 'Lexend-SemiBold.ttf'))]);
  const faces: Face[] = [...await own]; for (const f of extra) faces.push(await loadFace(f));
  const missing = () => [...new Set([...words])].filter((c) => !/[\s\p{Cf}\p{M}\p{Extended_Pictographic}]/u.test(c) && !faces.some((f) => f.glyph(c.codePointAt(0)!)));
  let left = missing(); if (!left.length) return faces;
  for (const file of SYSTEM_FONTS[process.platform] ?? await linuxFonts()) {
    const face = await loadFace(file).catch(() => null); if (!face || !left.some((c) => face.glyph(c.codePointAt(0)!))) continue;
    faces.push(face); left = missing(); if (!left.length) return faces;
  }
  throw new Error(`No font on this computer has these letters: ${left.slice(0, 12).join(' ')}. Add one with --font <file.ttf>, for example Noto Sans.`);
}
function measureWith(faces: Face[], shape: Shaper | null): Measure {
  const wide = /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Hangul}\p{Extended_Pictographic}]/u;
  return (text, size, bold) => {
    const shaped = shape?.(text); if (shaped) return shaped.width * size;
    let w = 0; const order = bold ? [faces[1]!, faces[0]!, ...faces.slice(2)] : faces;
    for (const c of text) { const code = c.codePointAt(0)!; if (/\p{M}|\p{Cf}/u.test(c)) continue; const f = order.find((x) => x.glyph(code)); w += f ? f.width(f.glyph(code)) / f.units : wide.test(c) ? 1 : 0.6; }
    return w * size * (bold && size > 40 ? 0.985 : 1);
  };
}

// ---------- Scripts whose letters change shape and place ----------
/** The drawing library counts widths wrongly in these scripts, so HarfBuzz sets their lines and only the outlines are drawn. */
const SHAPED = /[\p{Script=Devanagari}\p{Script=Bengali}\p{Script=Gurmukhi}\p{Script=Gujarati}\p{Script=Oriya}\p{Script=Tamil}\p{Script=Telugu}\p{Script=Kannada}\p{Script=Malayalam}\p{Script=Sinhala}\p{Script=Khmer}\p{Script=Myanmar}\p{Script=Tibetan}\p{Script=Thai}\p{Script=Lao}]/u;
interface Shaped { width: number; path(x: number, y: number, size: number): string }
type Shaper = (text: string) => Shaped | null;

async function shaperFor(faces: Face[]): Promise<Shaper> {
  const hb = await import('harfbuzzjs').then((m) => m.default ?? m); const fonts = new Map<Face, ReturnType<typeof hb.createFont>>(); const done = new Map<string, Shaped | null>();
  return (text) => {
    if (!SHAPED.test(text)) return null;
    const known = done.get(text); if (known !== undefined) return known;
    const face = faces.find((f) => [...text].every((c) => /[\s\p{Cf}]/u.test(c) || f.glyph(c.codePointAt(0)!))); if (!face) { done.set(text, null); return null; }
    let font = fonts.get(face); if (!font) { font = hb.createFont(hb.createFace(hb.createBlob(new Uint8Array(face.data)), 0)); fonts.set(face, font); }
    const buffer = hb.createBuffer(); buffer.addText(text); buffer.guessSegmentProperties(); hb.shape(font, buffer); const glyphs = buffer.json(); buffer.destroy();
    const shaped: Shaped = {
      width: glyphs.reduce((w, g) => w + g.ax, 0) / face.units,
      path(x, y, size) { const k = size / face.units; let at = 0; return glyphs.map((g) => { const d = font.glyphToPath(g.g); const out = d ? `<path d="${d}" transform="translate(${(x + (at + g.dx) * k).toFixed(2)} ${(y - g.dy * k).toFixed(2)}) scale(${k.toFixed(5)} ${(-k).toFixed(5)})"/>` : ''; at += g.ax; return out; }).join(''); },
    };
    done.set(text, shaped); return shaped;
  };
}

// ---------- Drawing ----------
type Resvg = typeof import('@resvg/resvg-wasm');
let engine: Promise<Resvg> | null = null;
/** Loads the drawing library once, only when a picture is made. */
const resvg = (): Promise<Resvg> => (engine ??= (async () => {
  const lib = await import('@resvg/resvg-wasm');
  await lib.initWasm(await fs.readFile(require.resolve('@resvg/resvg-wasm/index_bg.wasm')));
  return lib;
})());

export interface OgImage { png: Buffer; svg: string; card: Card }

export async function drawOgImage(req: CardRequest, options: { fonts?: string[] } = {}): Promise<OgImage> {
  const faces = await facesFor([req.title, req.subtitle, req.site].filter(Boolean).join(' '), options.fonts ?? []);
  // A line in another script is drawn with one font that has all of it, so its letters join as they should.
  const family = (text: string) => { const all = [...text].filter((c) => !/[\s\p{Cf}]/u.test(c)); return all.every((c) => faces[1]!.glyph(c.codePointAt(0)!)) ? null : faces.slice(2).find((f) => f.family && all.every((c) => f.glyph(c.codePointAt(0)!)))?.family ?? null; };
  const shape = SHAPED.test([req.title, req.subtitle, req.site].join(' ')) ? await shaperFor(faces) : null;
  const outline = (t: TextLine) => { const s = shape?.(t.text); if (!s) return null; const w = s.width * t.size; return `<g fill="${t.fill}">${s.path(t.x - (t.anchor === 'middle' ? w / 2 : t.anchor === 'end' ? w : 0), t.y, t.size)}</g>`; };
  const card = makeCard(req, measureWith(faces, shape)); const svg = toSvg(card);
  const { Resvg } = await resvg();
  const drawing = new Resvg(toSvg(card, { family, outline }), { font: { fontBuffers: faces.map((f) => new Uint8Array(f.data)), defaultFontFamily: 'Lexend' } });
  try { const image = drawing.render(); try { return { png: Buffer.from(image.asPng()), svg, card }; } finally { image.free(); } } finally { drawing.free(); }
}

const TYPES: Record<string, string> = { '.png': 'png', '.jpg': 'jpeg', '.jpeg': 'jpeg', '.webp': 'webp', '.gif': 'gif', '.svg': 'svg+xml' };
/** A picture file as a data: address, for the logo or photo of a card. */
export async function pictureFile(file: string): Promise<string> {
  const type = TYPES[path.extname(file).toLowerCase()]; if (!type) throw new Error(`${path.basename(file)}: use a PNG, JPEG, WebP, GIF or SVG picture.`);
  const data = await fs.readFile(file); if (data.length > 12_000_000) throw new Error(`${path.basename(file)} is bigger than 12 MB.`);
  return `data:image/${type};base64,${data.toString('base64')}`;
}

/** The words, brand colour and logo of a page, ready to put on a card. */
export async function cardFromPage(url: string): Promise<CardRequest> {
  const page = await loadPage(normalizeInputUrl(url));
  if (page.res.status >= 400) throw new Error(`The page answered HTTP ${page.res.status}.`);
  const p = readPreview(page.$, page.finalUrl); const brand = await resolveBrand(page).catch(() => null);
  // "Page title | Site name" becomes just the page title, because the site name has its own place on the card.
  const parts = p.title.split(/\s+[|·–—-]\s+/); const title = parts.length > 1 && parts[0]!.length >= 12 ? parts[0]! : p.title;
  const logo = brand?.logo && brand.logo.length < 1_500_000 && /^data:image\/(png|jpeg|webp|gif|svg\+xml);base64,/i.test(brand.logo) ? brand.logo : undefined;
  return { title: title || p.domain, subtitle: p.description || undefined, site: p.domain, logo, colour: brand && brand.source !== 'default' ? brand.primary : undefined };
}
