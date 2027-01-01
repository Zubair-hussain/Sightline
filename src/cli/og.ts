/** sightline og: makes share pictures from the command line. */
import * as fs from 'node:fs/promises';
import path from 'node:path';
import { edit, isHex, LAYOUTS, read, SIZES, STYLES, TOPICS, CONFIG, type CardRequest } from '../og';
import { cardFromPage, drawOgImage, pictureFile } from '../engine/og-image';
import { paintPicture } from '../engine/paint-client';

export const OG_HELP = `
Make a share picture (Open Graph image). Runs on this computer and costs nothing.

  sightline og "<title>" [options]
  sightline og <page address> [options]      Takes the words, colour and logo from the page

  --out <file>         .png or .svg with separate layers (default og-image.png)
  --subtitle <text>    Line under the title
  --site <name>        Shown at the bottom, for example hello.com
  --prompt <text>      How it should look: "calm, dark blue"
  --edit <text>        Changes in your own words: "bigger title, text in the middle"
  --size <name>        ${Object.entries(SIZES).map(([k, [w, h]]) => `${k} ${w}x${h}`).join(', ')}
  --count <n>          Make up to 8 different designs
  --variant <n>        One certain design: 0, 1, 2, 3 …
  --layout <name>      ${LAYOUTS.join(', ')}
  --style <name>       ${Object.keys(STYLES).join(', ')}
  --topic <name>       ${TOPICS.slice(0, 10).join(', ')},
                       ${TOPICS.slice(10).join(', ')}
  --mood <name>        ${CONFIG.moods.join(', ')}
  --colour <#hex>      Main colour
  --dark, --light      Background
  --logo <file>, --photo <file>, --font <file.ttf>
  --no-icon            Leave the illustration out
  --transparent        No background
  --ai                 Let Google's Nano Banana 3 paint the background. The title and prompt are sent to Google.
                       Uses your own GEMINI_API_KEY (Google bills you), or else Sightline's small shared allowance.
`;
export const OG_FLAGS = ['--dark', '--light', '--no-icon', '--transparent', '--ai'];

type Args = Record<string, string | boolean>;
export async function runOg(target: string | undefined, args: Args): Promise<void> {
  if (!target) { console.log(OG_HELP); process.exitCode = 1; return; }
  const text = (name: string) => (typeof args[name] === 'string' && args[name] ? args[name] as string : undefined);
  const one = <T extends string>(name: string, all: readonly T[]): T | undefined => { const v = text(name); if (v !== undefined && !all.includes(v as T)) throw new Error(`--${name} must be one of: ${all.join(', ')}`); return v as T | undefined; };
  const whole = (name: string, max: number) => { const v = text(name); if (v === undefined) return undefined; const n = Number(v); if (!Number.isInteger(n) || n < 0 || n > max) throw new Error(`--${name} must be a whole number up to ${max}`); return n; };
  const colour = text('colour') ?? text('color'); if (colour && !isHex(colour)) throw new Error('--colour must look like #1a73e8');

  const isPage = /^https?:\/\//i.test(target) || /^[\w-]+(\.[\w-]+)+(\/\S*)?$/.test(target);
  const page: CardRequest = isPage ? await cardFromPage(target) : { title: target };
  const given: Partial<CardRequest> = {
    title: text('title'), subtitle: text('subtitle'), site: text('site'), prompt: text('prompt'), size: one('size', Object.keys(SIZES) as (keyof typeof SIZES)[]), layout: one('layout', LAYOUTS),
    style: one('style', Object.keys(STYLES) as (keyof typeof STYLES)[]), topic: one('topic', TOPICS), mood: one('mood', CONFIG.moods), colour, variant: whole('variant', 9999),
    dark: args.dark ? true : args.light ? false : undefined, icon: args['no-icon'] ? false : undefined, transparent: args.transparent ? true : undefined,
    logo: text('logo') ? await pictureFile(text('logo')!) : undefined, photo: text('photo') ? await pictureFile(text('photo')!) : undefined,
  };
  let req: CardRequest = { ...page, ...Object.fromEntries(Object.entries(given).filter(([, v]) => v !== undefined)) };
  const words = text('edit');
  if (words) { const e = edit(req, words); if (!e.done.length) throw new Error(`Could not understand "${words}". Try: darker, bigger title, text in the middle, square, mountains, dark green.`); req = e.request; console.log(`  Changed: ${e.done.join(', ')}`); }

  const out = path.resolve(text('out') ?? 'og-image.png'); const kind = path.extname(out).toLowerCase();
  if (kind !== '.png' && kind !== '.svg') throw new Error('--out must end in .png or .svg');
  if (args.ai) {
    console.log('  Nano Banana 3 is painting. This can take half a minute…');
    const seen = read(req.title);
    const made = await paintPicture({ title: req.title, prompt: req.prompt ?? `a scene about ${req.topic ?? seen.topic}`, size: req.size, words: req.layout === 'right' ? 'right' : req.layout === 'center' || req.layout === 'frame' ? 'middle' : req.layout === 'poster' ? 'bottom' : 'left', colour: req.colour }, { app: 'package', key: process.env.GEMINI_API_KEY });
    req = { ...req, photo: made.picture };
    if (made.left !== undefined) console.log(`  AI pictures left today: ${made.left}`);
  }
  const count = Math.max(1, whole('count', 8) ?? 1); const fonts = text('font') ? [path.resolve(text('font')!)] : [];
  for (let i = 0; i < count; i++) {
    const made = await drawOgImage({ ...req, variant: (req.variant ?? 0) + i }, { fonts });
    const file = count === 1 ? out : out.replace(/(\.\w+)$/, `-${i + 1}$1`);
    await fs.writeFile(file, kind === '.svg' ? made.svg : made.png);
    console.log(`  ${file}  ${made.card.width}x${made.card.height}  ${made.card.topic}, ${made.card.mood}, ${made.card.style}, ${made.card.layout}`);
    if (i === count - 1) console.log(`\n  <meta property="og:image" content="https://${req.site ?? 'your-site.com'}/${path.basename(out)}">\n  <meta property="og:image:width" content="${made.card.width}">\n  <meta property="og:image:height" content="${made.card.height}">\n  <meta property="og:image:alt" content="${made.card.alt.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')}">\n`);
  }
}
