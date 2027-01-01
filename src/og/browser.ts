/** Draws a card in a web page: in the app and in the online demo. The words use the page's own fonts, so every language works. */
import { FONT, toSvg, type Card, type Measure } from './card.js';

const fontOf = (size: number, bold: boolean) => `${bold ? 600 : 400} ${size}px ${FONT}`;
const spacing = (size: number, bold: boolean) => (bold && size > 40 ? -size * 0.012 : 0);

/** Loads the font first; without this the first card is measured with another font. */
export const fontsReady = (): Promise<unknown> => Promise.allSettled([document.fonts.load(fontOf(40, true)), document.fonts.load(fontOf(40, false))]);

export function browserMeasure(): Measure {
  const ctx = document.createElement('canvas').getContext('2d')!;
  return (text, size, bold) => { ctx.font = fontOf(size, bold); return ctx.measureText(text).width + spacing(size, bold) * [...text].length; };
}

const load = (src: string): Promise<HTMLImageElement> => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error('This picture could not be read.')); i.src = src; });
const layer = (card: Card, keep: 'under' | 'over') => load(`data:image/svg+xml;charset=utf-8,${encodeURIComponent(toSvg({ ...card, under: keep === 'under' ? card.under : '', over: keep === 'over' ? card.over : '' }, { words: false }))}`);

export async function drawCard(canvas: HTMLCanvasElement, card: Card): Promise<void> {
  const [under, photo, over, logo] = await Promise.all([card.photo ? null : layer(card, 'under'), card.photo ? load(card.photo) : null, layer(card, 'over'), card.logo ? load(card.logo.href) : null]);
  const { width: w, height: h } = card;
  canvas.width = w; canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  if (under) ctx.drawImage(under, 0, 0, w, h);
  if (photo) { const k = Math.max(w / photo.width, h / photo.height); ctx.drawImage(photo, (w - photo.width * k) / 2, (h - photo.height * k) / 2, photo.width * k, photo.height * k); }
  ctx.drawImage(over, 0, 0, w, h);
  ctx.textBaseline = 'alphabetic';
  for (const t of card.texts) {
    ctx.font = fontOf(t.size, t.bold); ctx.fillStyle = t.fill; ctx.direction = t.rtl ? 'rtl' : 'ltr';
    ctx.letterSpacing = `${spacing(t.size, t.bold)}px`; ctx.textAlign = t.anchor === 'middle' ? 'center' : t.anchor === 'end' ? 'right' : 'left';
    ctx.fillText(t.text, t.x, t.y);
  }
  if (logo && card.logo) { const k = card.logo.size / Math.max(logo.width || 1, logo.height || 1); const lw = (logo.width || 1) * k, lh = (logo.height || 1) * k; ctx.drawImage(logo, card.logo.x + (card.logo.size - lw) / 2, card.logo.y + (card.logo.size - lh) / 2, lw, lh); }
}

/** A chosen file or painted picture as a data: address, made smaller when it is bigger than needed. */
export async function shrink(src: string, max: number, type: 'image/jpeg' | 'image/png' = 'image/jpeg'): Promise<string> {
  const i = await load(src); const k = Math.min(1, max / Math.max(i.width, i.height)); const c = document.createElement('canvas');
  c.width = Math.max(1, Math.round(i.width * k)); c.height = Math.max(1, Math.round(i.height * k)); c.getContext('2d')!.drawImage(i, 0, 0, c.width, c.height);
  return c.toDataURL(type, 0.9);
}
