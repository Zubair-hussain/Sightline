/**
 * Draws every icon: the website's favicon, iPhone home-screen and PWA icons, and one icon per server.
 * The results are committed. Run it again after changing a drawing: npm run icons --prefix web
 */
import { promises as fs } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const at = (...p: string[]) => path.join(root, ...p);

/** Sightline's own mark, drawn on a 1024 canvas (same shapes as build/icon.svg). */
const MARK = '<circle cx="470" cy="470" r="230" fill="none" stroke="#3a3a3c" stroke-width="56"/><circle cx="470" cy="470" r="230" fill="none" stroke="#2997ff" stroke-width="56" stroke-linecap="round" stroke-dasharray="1083 1445" transform="rotate(-90 470 470)"/><path d="M640 640 800 800" stroke="#fff" stroke-width="72" stroke-linecap="round"/><path d="M385 478 445 538 565 410" fill="none" stroke="#fff" stroke-width="52" stroke-linecap="round" stroke-linejoin="round"/>';
const RACK = 'M4 4.5h16v6H4zM4 13.5h16v6H4z';

/** One entry per server: two tile colours and a drawing on a 24 grid. No two share a colour, so tabs differ at a glance. */
const SERVERS: Record<string, { name: string; from: string; to: string; d: string; dots?: [number, number][] }> = {
  server: { name: 'Audit API', from: '#34c759', to: '#0b7a34', d: RACK, dots: [[7.5, 7.5], [7.5, 16.5]] },
  amazon: { name: 'Amazon listing API', from: '#ffb340', to: '#d96a00', d: 'M5 8h14l1 12.5H4zM8.5 11V7a3.5 3.5 0 0 1 7 0v4' },
  intelligence: { name: 'Ranking Intelligence API', from: '#40c8e0', to: '#0a6a86', d: 'M3.5 17.5 9 11.5l4 4 7.5-8.5M15 7h5.5v5.5' },
  weekly: { name: 'Weekly report API', from: '#ff6482', to: '#c2134a', d: 'M3.5 5.5h17v13h-17zM4 6.5l8 6.5 8-6.5' },
  'search-lab': { name: 'Search Lab', from: '#bf7bff', to: '#6a1fc2', d: 'M9 3.5h6M10 3.5v6L4.5 19a1 1 0 0 0 .9 1.5h13.2a1 1 0 0 0 .9-1.5L14 9.5v-6M7.5 15h9' },
  'vercel-1': { name: 'Audit replica 1', from: '#8e8e93', to: '#2c2c2e', d: 'M8.5 7.5 13 4v16M8.5 20h9' },
  'vercel-2': { name: 'Audit replica 2', from: '#5e8bff', to: '#1c3fae', d: 'M7.5 8a4.5 4.5 0 1 1 8 3L7.5 20h9.5' },
  netlify: { name: 'Audit replica 3', from: '#2ed3b7', to: '#04705f', d: 'M7.5 4h9l-5 6.5a4.75 4.75 0 1 1-4.5 6.5' },
  render: { name: 'Audit replica 4', from: '#7d7aff', to: '#3634a3', d: 'M14.5 20V4L6.5 15h11.5' },
  aws: { name: 'Audit replica 5', from: '#ffd60a', to: '#a87a00', d: 'M16.5 4H9l-1 7a5 5 0 1 1-1 7' },
};

const svg = (inside: string, title: string) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024" role="img"><title>${title}</title>${inside}</svg>\n`;
const shade = (from: string, to: string) => `<defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${from}"/><stop offset="1" stop-color="${to}"/></linearGradient></defs>`;
/** `corner` 0 fills the square: iPhones and Android cut their own corners, and see-through corners would turn black. */
const tile = (corner: number) => `<rect width="1024" height="1024" rx="${corner}" fill="url(#g)"/>`;

function serverSvg(id: string, corner: number): string {
  const s = SERVERS[id];
  const dots = (s.dots ?? []).map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.3" fill="#fff" stroke="none"/>`).join('');
  return svg(`${shade(s.from, s.to)}${tile(corner)}<g transform="translate(164 164) scale(29)" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="${s.d}"/>${dots}</g>`, s.name);
}
/** `scale` 1 suits a normal icon. Maskable icons may lose everything outside the middle 80%. */
const siteSvg = (corner: number, scale: number) => svg(`${shade('#2a2a2c', '#000000')}${tile(corner)}<g transform="translate(512 512) scale(${scale}) translate(-536 -536)">${MARK}</g>`, 'Sightline');

const png = (source: string, size: number) => sharp(Buffer.from(source), { density: 300 }).resize(size, size).png({ compressionLevel: 9, palette: size > 64 }).toBuffer();

/** A .ico file holding PNG pictures, which every current browser reads. */
async function ico(source: string): Promise<Buffer> {
  const sizes = [16, 32, 48];
  const images = await Promise.all(sizes.map((s) => png(source, s)));
  const head = Buffer.alloc(6 + 16 * sizes.length);
  head.writeUInt16LE(1, 2); head.writeUInt16LE(sizes.length, 4);
  let offset = head.length;
  images.forEach((image, i) => {
    const e = 6 + 16 * i;
    head.writeUInt8(sizes[i], e); head.writeUInt8(sizes[i], e + 1);
    head.writeUInt16LE(1, e + 4); head.writeUInt16LE(32, e + 6);
    head.writeUInt32LE(image.length, e + 8); head.writeUInt32LE(offset, e + 12);
    offset += image.length;
  });
  return Buffer.concat([head, ...images]);
}

async function save(file: string, data: string | Buffer): Promise<void> {
  await fs.mkdir(path.dirname(file), { recursive: true });
  await fs.writeFile(file, data);
}

const ROUND = 224;
for (const id of Object.keys(SERVERS)) {
  if (id === 'search-lab') continue;
  await save(at('web/public/servers', `${id}.svg`), serverSvg(id, ROUND));
  await save(at('web/public/servers', `${id}.ico`), await ico(serverSvg(id, ROUND)));
  await save(at('web/public/servers', `${id}.png`), await png(serverSvg(id, 0), 180));
}
// These two are deployed on their own, so they carry their icon themselves.
for (const [id, dir] of [['weekly', 'weekly/public'], ['search-lab', 'search-lab/public']]) {
  await save(at(dir, 'icon.svg'), serverSvg(id, ROUND));
  await save(at(dir, 'favicon.ico'), await ico(serverSvg(id, ROUND)));
  await save(at(dir, 'apple-touch-icon.png'), await png(serverSvg(id, 0), 180));
}
for (const size of [192, 512]) await save(at('search-lab/public', `icon-${size}.png`), await png(serverSvg('search-lab', 0), size));

await save(at('web/public/favicon.ico'), await ico(siteSvg(ROUND, 1.2)));
await save(at('web/public/apple-touch-icon.png'), await png(siteSvg(0, 1.05), 180));
for (const size of [192, 512]) await save(at('web/public', `icon-${size}.png`), await png(siteSvg(ROUND, 1.1), size));
await save(at('web/public/icon-maskable-512.png'), await png(siteSvg(0, 0.92), 512));
console.log('Icons written.');
