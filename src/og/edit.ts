/** Changes a card from plain words: "darker, bigger title and the text on the right". Works without the internet. */
import { read } from './model.js';
import { STYLES, type StyleName } from './art.js';
import { TOPICS } from './motifs.js';
import { SIZES, type CardRequest, type SizeName } from './card.js';

export interface Edit { request: CardRequest; done: string[] }

const STYLE_WORDS: [RegExp, StyleName][] = [
  [/\b(mountains?|hills?|landscape|ridges?)\b/, 'ridges'], [/\b(waves?|ribbons?|flow(ing)?)\b/, 'waves'], [/\b(orbits?|planets?|rings?|stars?)\b/, 'orbits'], [/\b(blocks?|geometric|shapes|bauhaus)\b/, 'blocks'],
  [/\b(rays?|sunburst|beams?|sun)\b/, 'rays'], [/\b(contours?|map|topographic|lines)\b/, 'contours'], [/\b(cubes?|3d|isometric)\b/, 'cubes'], [/\b(dots?|halftone)\b/, 'dots'], [/\b(glass|panels?|layers)\b/, 'glass'], [/\b(aurora|gradients?|glow|blurry|smooth)\b/, 'aurora'],
];
const SIZE_WORDS: [RegExp, SizeName][] = [[/\b(square|instagram post|1:1)\b/, 'square'], [/\b(story|stories|reel|tiktok|9:16)\b/, 'story'], [/\bportrait\b|\b4:5\b/, 'portrait'], [/\bpinterest\b|\bpin\b/, 'pinterest'], [/\blinkedin\b/, 'linkedin'], [/\b(twitter|16:9)\b/, 'x'], [/\b(open graph|og size|facebook|landscape size)\b/, 'og']];

export function edit(before: CardRequest, words: string): Edit {
  const r: CardRequest = { ...before }; const done: string[] = [];
  let s = ` ${words.normalize('NFKC').toLowerCase()} `;
  // Takes the words it understood out, so "dark" in "dark blue" is not read twice.
  const take = (re: RegExp, what: string | ((m: RegExpExecArray) => string), change: (m: RegExpExecArray) => void) => { const m = re.exec(s); if (!m) return false; change(m); s = s.replace(re, ' '); done.push(typeof what === 'string' ? what : what(m)); return true; };

  const said = /(title|headline|subtitle|description|site|name)?[^"“”']{0,24}["“]([^"”]{1,200})["”]/i.exec(words);
  if (said) {
    const which = said[1]?.toLowerCase(); const text = said[2]!.trim(); s = s.replace(said[0].toLowerCase(), ' ');
    if (which === 'subtitle' || which === 'description') r.subtitle = text; else if (which === 'site' || which === 'name') r.site = text; else r.title = text;
    done.push(`${which ?? 'title'}: ${text}`);
  }
  take(/#([0-9a-f]{6})\b/, (m) => m[0], (m) => { r.colour = m[0]; });
  const off = '\\b(?:no|without|hide|remove|delete|drop)(?: the| any)? ';
  take(new RegExp(`${off}(?:icon|illustration|drawing|object)s?\\b`), 'no illustration', () => { r.icon = false; });
  take(new RegExp(`${off}(?:logo)\\b`), 'no logo', () => { r.logo = undefined; });
  take(new RegExp(`${off}(?:photo|picture|image)\\b`), 'no photo', () => { r.photo = undefined; });
  take(new RegExp(`${off}(?:subtitle|description)\\b`), 'no description', () => { r.subtitle = undefined; });
  take(new RegExp(`${off}(?:site|site name|address|url|domain)\\b`), 'no site name', () => { r.site = undefined; });
  take(new RegExp(`${off}background\\b|\\btransparent(?: background)?\\b`), 'transparent background', () => { r.transparent = true; });
  take(/\b(?:show|add|bring back)(?: the| an?)? (?:icon|illustration|drawing)\b/, 'illustration', () => { r.icon = true; });
  take(/\b(?:big(?:ger)?|larger?|huge)(?: the)? (?:title|text|words|headline|font)\b|\b(?:title|text|words|headline|font)(?: much| a bit)? (?:big(?:ger)?|larger)\b/, 'bigger title', () => { r.scale = Math.min(1.5, (r.scale ?? 1) + 0.2); });
  take(/\b(?:small(?:er)?|tiny)(?: the)? (?:title|text|words|headline|font)\b|\b(?:title|text|words|headline|font)(?: much| a bit)? smaller\b/, 'smaller title', () => { r.scale = Math.max(0.6, (r.scale ?? 1) - 0.2); });
  take(/\b(?:text|title|words|headline|everything|it|them)?(?: to| on| in)?(?: the)? (cent(?:er|re)(?:ed|d)?|middle)\b/, 'text in the middle', () => { r.layout = 'center'; });
  take(/\b(?:to|on|at) the (left|right|bottom)\b|\b(?:text|title|words) (left|right|bottom)\b/, (m) => `text ${m[1] ?? m[2]}`, (m) => { const at = m[1] ?? m[2]; r.layout = at === 'bottom' ? 'poster' : at as 'left' | 'right'; });
  take(/\b(split|frame|framed|poster)(?: layout)?\b/, (m) => `${m[1]} layout`, (m) => { r.layout = m[1] === 'split' ? 'split' : m[1] === 'poster' ? 'poster' : 'frame'; });
  for (const [re, name] of SIZE_WORDS) if (take(re, `${name} ${SIZES[name].join(' x ')}`, () => { r.size = name; })) break;
  for (const [re, name] of STYLE_WORDS) if (name in STYLES && take(re, `${name} background`, () => { r.style = name; })) break;
  for (const name of TOPICS) if (take(new RegExp(`\\b${name}(?: icon| illustration| topic)\\b`), `${name} illustration`, () => { r.topic = name; r.icon = true; })) break;
  if (take(/\b(another|different|new|next|try again|other)\b(?: one| version| design| idea)?/, 'another design', () => { r.variant = (r.variant ?? 0) + 1; })) { if (r.layout === before.layout) r.layout = undefined; if (r.style === before.style) r.style = undefined; }
  const calm = /\b(calm|bold|premium|playful|serious|futuristic|warm|natural|elegant|luxury|luxurious|fun|professional|minimal|energetic|friendly|organic)\b/;
  const mood: Record<string, string> = { elegant: 'premium', luxury: 'premium', luxurious: 'premium', fun: 'playful', professional: 'serious', minimal: 'calm', energetic: 'bold', friendly: 'warm', organic: 'natural' };
  take(calm, (m) => `${mood[m[1]!] ?? m[1]} feeling`, (m) => { r.mood = mood[m[1]!] ?? m[1]!; });
  // A shade directly before a colour belongs to the colour ("dark green"); alone it changes the whole card.
  take(/\b(?:darker|dark mode|night|dark)\b(?! ?\w*(?:red|blue|green|pink|purple|brown|orange|yellow|gold|teal|grey|gray|violet|cyan|magenta))/, 'dark', () => { r.dark = true; });
  take(/\b(?:lighter|brighter|light mode|day|white background|light)\b(?! ?\w*(?:red|blue|green|pink|purple|brown|orange|yellow|gold|teal|grey|gray|violet|cyan|magenta))/, 'light', () => { r.dark = false; });
  const rest = s.replace(/\b(make|it|the|a|an|and|with|more|less|please|use|to|in|on|colou?rs?|background|theme|look|style|change|turn|into|of|for|me|i|want|feel|feeling|very|bit|much|card|picture|image|now|should|be|is)\b/g, ' ').replace(/[^\p{L}\p{N} ]/gu, ' ').replace(/\s+/g, ' ').trim();
  if (rest) { const colour = read(rest).colour; if (colour) { r.colour = colour; done.push(`colour ${colour} (${rest})`); } }
  return { request: r, done };
}
