/* Checks that every app carries the Sightline logo, not a default icon.
   Logo files only: npm run check:icons. With the packaged apps too: npm run check:icons -- dist */
import { execFileSync } from 'node:child_process';
import * as fs from 'node:fs';
import * as os from 'node:os';
import * as path from 'node:path';
import * as zlib from 'node:zlib';
import * as ResEdit from 'resedit';

export const MASTER = { svg: 'logo/logo.svg', png: 'logo/logo-1024.png' };
export const SVG_COPIES = ['build/icon.svg', 'renderer/assets/logo.svg', 'web/public/assets/icon.svg'];
export const PNG_COPIES = ['build/icon.png', 'web/public/assets/icon-180.png'];

const GRID = 16;
/** Average difference per colour channel (0 to 255). Resized copies of the logo stay well below this. */
const LIMIT = 10;

const PNG_MAGIC = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
const isPng = (b: Buffer) => b.subarray(0, 8).equals(PNG_MAGIC);

/** Shrinks a PNG to a 16x16 picture (premultiplied RGBA), so icons of any size can be compared. */
export function fingerprint(png: Buffer): Float64Array {
  if (!isPng(png)) throw new Error('not a PNG image');
  const width = png.readUInt32BE(16), height = png.readUInt32BE(20);
  const depth = png[24], type = png[25], interlaced = png[28];
  const channels = ({ 0: 1, 2: 3, 3: 1, 4: 2, 6: 4 } as Record<number, number>)[type];
  if (depth !== 8 || !channels || interlaced) throw new Error(`unsupported PNG (depth ${depth}, type ${type}, interlace ${interlaced})`);
  let palette: Buffer = Buffer.alloc(0), alphas: Buffer = Buffer.alloc(0);
  const data: Buffer[] = [];
  for (let at = 8; at + 8 <= png.length;) {
    const length = png.readUInt32BE(at), name = png.toString('latin1', at + 4, at + 8), body = png.subarray(at + 8, at + 8 + length);
    if (name === 'PLTE') palette = body;
    else if (name === 'tRNS') alphas = body;
    else if (name === 'IDAT') data.push(body);
    at += length + 12;
  }
  const raw = zlib.inflateSync(Buffer.concat(data));
  const stride = width * channels;
  const sums = new Float64Array(GRID * GRID * 4), counts = new Float64Array(GRID * GRID);
  let above: Uint8Array = new Uint8Array(stride);
  for (let y = 0; y < height; y++) {
    const start = y * (stride + 1), filter = raw[start], row = new Uint8Array(stride);
    for (let i = 0; i < stride; i++) {
      const a = i >= channels ? row[i - channels] : 0, b = above[i], c = i >= channels ? above[i - channels] : 0;
      let guess = 0;
      if (filter === 1) guess = a;
      else if (filter === 2) guess = b;
      else if (filter === 3) guess = (a + b) >> 1;
      else if (filter === 4) {
        const pa = Math.abs(b - c), pb = Math.abs(a - c), pc = Math.abs(a + b - 2 * c);
        guess = pa <= pb && pa <= pc ? a : pb <= pc ? b : c;
      }
      row[i] = raw[start + 1 + i] + guess;
    }
    above = row;
    for (let x = 0; x < width; x++) {
      const p = x * channels;
      let r = row[p], g = r, b = r, alpha = 255;
      if (type === 2 || type === 6) { g = row[p + 1]; b = row[p + 2]; }
      if (type === 3) { const n = row[p]; [r, g, b] = palette.subarray(n * 3, n * 3 + 3); alpha = alphas[n] ?? 255; }
      if (type === 4) alpha = row[p + 1];
      if (type === 6) alpha = row[p + 3];
      const cell = Math.floor((y * GRID) / height) * GRID + Math.floor((x * GRID) / width);
      sums[cell * 4] += (r * alpha) / 255; sums[cell * 4 + 1] += (g * alpha) / 255; sums[cell * 4 + 2] += (b * alpha) / 255; sums[cell * 4 + 3] += alpha;
      counts[cell]++;
    }
  }
  return sums.map((v, i) => v / (counts[i >> 2] || 1));
}

/** How far an icon is from the logo: 0 is the same picture. */
export function difference(icon: Buffer, logo: Buffer): number {
  const a = fingerprint(icon), b = fingerprint(logo);
  return a.reduce((sum, v, i) => sum + Math.abs(v - b[i]), 0) / a.length;
}

/** The largest picture of the icon Windows shows for an .exe. */
export function exeIcon(file: string): Buffer {
  const resources = ResEdit.NtExecutableResource.from(ResEdit.NtExecutable.from(fs.readFileSync(file), { ignoreCert: true }));
  const group = ResEdit.Resource.IconGroupEntry.fromEntries(resources.entries)[0];
  if (!group) throw new Error('has no icon');
  const pictures = group.getIconItemsFromEntries(resources.entries).filter((i) => !i.isIcon()).map((i) => Buffer.from((i as { bin: ArrayBuffer }).bin));
  return largest(pictures);
}

/** The largest picture in a macOS .icns file. */
export function icnsIcon(icns: Buffer): Buffer {
  const pictures: Buffer[] = [];
  for (let at = 8; at + 8 <= icns.length;) {
    const length = icns.readUInt32BE(at + 4);
    if (length < 8) break;
    const body = icns.subarray(at + 8, at + length);
    if (isPng(body)) pictures.push(body);
    at += length;
  }
  return largest(pictures);
}

function largest(pictures: Buffer[]): Buffer {
  const found = pictures.filter(isPng).sort((a, b) => b.readUInt32BE(16) - a.readUInt32BE(16))[0];
  if (!found) throw new Error('has no PNG icon');
  return found;
}

/** Reads one file out of the app's app.asar archive. */
export function asarFile(asar: string, name: string): Buffer {
  const fd = fs.openSync(asar, 'r');
  try {
    const read = (length: number, at: number) => { const b = Buffer.alloc(length); fs.readSync(fd, b, 0, length, at); return b; };
    const head = read(16, 0);
    type Entry = { files?: Record<string, Entry>; offset?: string; size?: number };
    let entry: Entry | undefined = JSON.parse(read(head.readUInt32LE(12), 16).toString('utf8')) as Entry;
    for (const part of name.split('/')) entry = entry?.files?.[part];
    if (entry?.offset === undefined || entry.size === undefined) throw new Error(`${name} is missing`);
    return read(entry.size, 8 + head.readUInt32LE(4) + Number(entry.offset));
  } finally { fs.closeSync(fd); }
}

function walk(dir: string, keep: (file: string) => boolean): string[] {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const full = path.join(dir, e.name);
    return e.isDirectory() ? walk(full, keep) : e.isFile() && keep(full) ? [full] : [];
  });
}

/** Checks everything and returns one line per icon. `dist` is the folder electron-builder wrote. */
export function checkIcons(root: string, dist?: string, platform: NodeJS.Platform = process.platform): { ok: boolean; line: string }[] {
  const results: { ok: boolean; line: string }[] = [];
  const check = (label: string, test: () => string) => {
    try { results.push({ ok: true, line: `${label}: ${test()}` }); } catch (e) { results.push({ ok: false, line: `${label}: ${(e as Error).message}` }); }
  };
  const logo = fs.readFileSync(path.join(root, MASTER.png));
  const text = (b: Buffer) => b.toString('utf8').replace(/\r\n/g, '\n');
  const svg = text(fs.readFileSync(path.join(root, MASTER.svg)));
  const sameSvg = (b: Buffer) => { if (text(b) !== svg) throw new Error(`is not ${MASTER.svg}; run npm run icon`); return 'same file'; };
  const samePicture = (b: Buffer) => {
    const d = difference(b, logo);
    if (d > LIMIT) throw new Error(`is not the Sightline logo (difference ${d.toFixed(1)}, limit ${LIMIT})`);
    return `matches, ${b.readUInt32BE(16)}px (difference ${d.toFixed(1)})`;
  };

  for (const f of SVG_COPIES) check(f, () => sameSvg(fs.readFileSync(path.join(root, f))));
  for (const f of PNG_COPIES) check(f, () => samePicture(fs.readFileSync(path.join(root, f))));
  if (!dist) return results;

  const need = (what: string, files: string[]) => { if (!files.length) results.push({ ok: false, line: `${what}: none found in ${dist}` }); return files; };
  const name = (f: string) => path.relative(dist, f).replace(/\\/g, '/');
  for (const f of need('app.asar', walk(dist, (x) => path.basename(x) === 'app.asar'))) {
    check(`${name(f)} window icon`, () => samePicture(asarFile(f, 'build/icon.png')));
    check(`${name(f)} logo in the app`, () => sameSvg(asarFile(f, 'renderer/assets/logo.svg')));
  }
  if (platform === 'win32') {
    const top = fs.readdirSync(dist).filter((f) => /^Sightline.*\.exe$/.test(f)).map((f) => path.join(dist, f));
    const app = walk(dist, (x) => path.basename(x) === 'Sightline.exe');
    for (const f of [...need('Windows app', app), ...need('Windows installer', top.filter((f) => !app.includes(f)))]) check(name(f), () => samePicture(exeIcon(f)));
  }
  if (platform === 'darwin') {
    const icons = walk(dist, (x) => /Sightline\.app\/Contents\/Resources\/[^/]+\.icns$/.test(x));
    for (const f of need('macOS app icon', icons)) check(name(f), () => samePicture(icnsIcon(fs.readFileSync(f))));
  }
  if (platform === 'linux') {
    const packages = fs.readdirSync(dist).filter((f) => /\.(AppImage|deb|rpm)$/.test(f)).map((f) => path.resolve(dist, f));
    for (const f of need('Linux package', packages)) {
      const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'sightline-icons-'));
      try {
        if (f.endsWith('.deb')) execFileSync('dpkg-deb', ['-x', f, dir]);
        else if (f.endsWith('.rpm')) execFileSync('sh', ['-c', 'rpm2cpio "$1" | cpio -idm --quiet', 'sh', f], { cwd: dir });
        else { fs.chmodSync(f, 0o755); execFileSync(f, ['--appimage-extract'], { cwd: dir, stdio: 'ignore' }); }
        const icons = walk(dir, (x) => /\/share\/icons\/.*\/sightline\.png$/i.test(x));
        if (!icons.length) throw new Error('has no icon');
        for (const icon of icons) check(`${name(f)} ${path.relative(dir, icon)}`, () => samePicture(fs.readFileSync(icon)));
      } catch (e) {
        results.push({ ok: false, line: `${name(f)}: ${(e as Error).message}` });
      } finally { fs.rmSync(dir, { recursive: true, force: true }); }
    }
  }
  return results;
}

if (require.main === module) {
  const results = checkIcons(path.join(__dirname, '..', '..'), process.argv[2]);
  for (const r of results) console.log(`${r.ok ? 'ok   ' : 'WRONG'} ${r.line}`);
  const wrong = results.filter((r) => !r.ok).length;
  console.log(wrong ? `${wrong} of ${results.length} icons are wrong` : `All ${results.length} icons are the Sightline logo`);
  process.exit(wrong ? 1 : 0);
}
