/** The make_og_image tool for AI apps. Every setting is a plain field, so the AI app can change one and call again. */
import * as fs from 'node:fs/promises';
import path from 'node:path';
import { CONFIG, edit, isHex, LAYOUTS, SIZES, STYLES, TOPICS, type CardRequest } from '../og';
import { cardFromPage, drawOgImage, pictureFile } from '../engine/og-image';
import { paintPicture } from '../engine/paint-client';

type Json = Record<string, unknown>;
const pick = (all: readonly string[], description: string) => ({ type: 'string', enum: all, description });
const str = (description: string) => ({ type: 'string', description });

export const OG_TOOL: Json = {
  name: 'make_og_image', title: 'Make a share picture',
  description: 'Make an Open Graph share picture (PNG) from a title or a page address. Runs on this computer; the text is always exact. To change a picture, call again with the settings from the last answer plus "edit" in plain words.',
  inputSchema: { type: 'object', properties: {
    title: str('Headline on the picture. Not needed with url.'), url: str('Page to take the title, description, colour and logo from'), subtitle: str('Line under the title'), site: str('Site name, e.g. hello.com'),
    prompt: str('How it should look, e.g. "calm, dark blue"'), edit: str('Changes in plain words, e.g. "bigger title, text in the middle, dark green"'),
    size: pick(Object.keys(SIZES), 'Default og (1200x630)'), layout: pick(LAYOUTS, 'Where the text goes'), style: pick(Object.keys(STYLES), 'Background drawing'), topic: pick(TOPICS, 'Illustration'), mood: pick(CONFIG.moods, 'Feeling'),
    colour: str('Main colour as #rrggbb'), dark: { type: 'boolean' }, icon: { type: 'boolean', description: 'false leaves the illustration out' }, transparent: { type: 'boolean' }, scale: { type: 'number', description: 'Title size, 1 is normal' }, variant: { type: 'number', description: '0, 1, 2, 3 …: another design each' },
    logo_file: str('Path of a logo picture'), photo_file: str('Path of a background photo'), save_to: str('Path of a new .png or .svg file'),
    ai: { type: 'boolean', description: 'Let Google\'s Nano Banana 3 paint the background. Sends the title and prompt to Google and may cost money, so ask the user first.' },
  } },
};

export async function makeOgImage(args: Json): Promise<{ content: Json[] }> {
  const text = (name: string) => (typeof args[name] === 'string' && args[name] ? args[name] as string : undefined);
  const one = <T extends string>(name: string, all: readonly T[]) => { const v = text(name); if (v && !all.includes(v as T)) throw new Error(`${name} must be one of: ${all.join(', ')}`); return v as T | undefined; };
  const yes = (name: string) => (typeof args[name] === 'boolean' ? args[name] as boolean : undefined);
  const num = (name: string) => (typeof args[name] === 'number' && Number.isFinite(args[name]) ? args[name] as number : undefined);
  if (!text('title') && !text('url')) throw new Error('Pass a title or a url.');
  const colour = text('colour'); if (colour && !isHex(colour)) throw new Error('colour must look like #1a73e8');
  const save = text('save_to') ? path.resolve(text('save_to')!) : null; if (save && !/\.(png|svg)$/i.test(save)) throw new Error('save_to must end in .png or .svg');
  const page: CardRequest = text('url') ? await cardFromPage(text('url')!) : { title: text('title')! };
  const given: Partial<CardRequest> = {
    title: text('title'), subtitle: text('subtitle'), site: text('site'), prompt: text('prompt'), size: one('size', Object.keys(SIZES) as (keyof typeof SIZES)[]), layout: one('layout', LAYOUTS), style: one('style', Object.keys(STYLES) as (keyof typeof STYLES)[]),
    topic: one('topic', TOPICS), mood: one('mood', CONFIG.moods), colour, dark: yes('dark'), icon: yes('icon'), transparent: yes('transparent'), scale: num('scale'), variant: num('variant'),
    logo: text('logo_file') ? await pictureFile(text('logo_file')!) : undefined, photo: text('photo_file') ? await pictureFile(text('photo_file')!) : undefined,
  };
  let req: CardRequest = { ...page, ...Object.fromEntries(Object.entries(given).filter(([, v]) => v !== undefined)) }; let changed = '';
  if (text('edit')) { const e = edit(req, text('edit')!); req = e.request; changed = e.done.length ? `Changed: ${e.done.join(', ')}.\n` : 'Nothing in "edit" was understood. Use the fields instead.\n'; }
  if (args.ai === true) req = { ...req, photo: (await paintPicture({ title: req.title, prompt: req.prompt, size: req.size, colour: req.colour }, { app: 'package', key: process.env.GEMINI_API_KEY })).picture };
  const made = await drawOgImage(req);
  // A new file only: an AI app must not overwrite something by mistake.
  if (save) await fs.writeFile(save, /\.svg$/i.test(save) ? made.svg : made.png, { flag: 'wx' }).catch((e: NodeJS.ErrnoException) => { throw new Error(e.code === 'EEXIST' ? `${save} exists already. Choose another name.` : e.message); });
  const { logo: _l, photo: _p, ...rest } = req;
  return { content: [
    { type: 'image', data: made.png.toString('base64'), mimeType: 'image/png' },
    { type: 'text', text: `${changed}${save ? `Saved to ${save}\n` : ''}${made.card.width}x${made.card.height}, ${made.card.style} background, ${made.card.layout} layout.\nSettings for the next change: ${JSON.stringify({ ...rest, topic: made.card.topic, mood: made.card.mood })}` },
  ] };
}
