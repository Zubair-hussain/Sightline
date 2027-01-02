import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as fs from 'node:fs';
import * as path from 'node:path';
import * as zlib from 'node:zlib';
import { MASTER, checkIcons, difference, fingerprint } from '../src/tools/check-icons';

const root = path.join(__dirname, '../..');
const logo = fs.readFileSync(path.join(root, MASTER.png));

/** A plain one-colour PNG (the checker does not read the CRC). */
function plain(size: number, rgba: number[]): Buffer {
  const chunk = (name: string, body: Buffer) => { const b = Buffer.alloc(body.length + 12); b.writeUInt32BE(body.length, 0); b.write(name, 4, 'latin1'); body.copy(b, 8); return b; };
  const head = Buffer.alloc(13); head.writeUInt32BE(size, 0); head.writeUInt32BE(size, 4); head[8] = 8; head[9] = 6;
  const row = Buffer.concat([Buffer.from([0]), ...Array.from({ length: size }, () => Buffer.from(rgba))]);
  const data = zlib.deflateSync(Buffer.concat(Array.from({ length: size }, () => row)));
  return Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), chunk('IHDR', head), chunk('IDAT', data), chunk('IEND', Buffer.alloc(0))]);
}

test('the app, website and installers use the same logo', () => {
  assert.deepEqual(checkIcons(root).filter((r) => !r.ok), []);
});

test('a different icon is refused', () => {
  assert.equal(difference(logo, logo), 0);
  assert.ok(difference(plain(64, [43, 46, 58, 255]), logo) > 10, 'a dark square is not the logo');
  assert.ok(difference(plain(64, [0, 0, 0, 0]), logo) > 10, 'an empty icon is not the logo');
  assert.throws(() => fingerprint(Buffer.from('GIF89a')), /not a PNG/);
});

test('a dist folder without apps fails instead of passing quietly', () => {
  const empty = fs.mkdtempSync(path.join(root, 'out-test', 'icons-'));
  try {
    for (const platform of ['win32', 'darwin', 'linux'] as const) assert.ok(checkIcons(root, empty, platform).some((r) => !r.ok && /none found/.test(r.line)), platform);
  } finally { fs.rmSync(empty, { recursive: true }); }
});
