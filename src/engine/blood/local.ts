/** Blood audit of a local folder (experimental). Command line only; nothing leaves the computer. */
import { promises as fs } from 'node:fs';
import * as path from 'node:path';
import { scoreChecks } from '../util';
import { BLOOD_ADVISORIES_DATE } from './advisories';
import { bloodChecks, lockedVersion, parseManifest, unauditedLines, type BloodProject } from './scan';

export interface BloodReport {
  target: string;
  advisoriesDate: string;
  score: number | null;
  projects: BloodProject[];
  checks: SL.Check[];
}

const SKIP_DIRS = new Set(['.git', '.blood', 'node_modules', 'dist', 'build', 'out', 'target', 'vendor', 'coverage']);
const TEST_FILE = /(^|\/)(tests\/|tests\.blood$|[^/]*_tests?\.blood$)/;
const MAX_FILE = 2 * 1024 * 1024;

async function bloodFiles(root: string): Promise<string[]> {
  const found: string[] = [];
  const walk = async (dir: string): Promise<void> => {
    // Links are neither files nor folders here, so the scan cannot be led out of the folder.
    for (const e of await fs.readdir(dir, { withFileTypes: true })) {
      const p = path.join(dir, e.name);
      if (e.isDirectory()) { if (!SKIP_DIRS.has(e.name)) await walk(p).catch(() => undefined); }
      else if (e.isFile() && (e.name.endsWith('.blood') || e.name === 'package.lock')) found.push(path.relative(root, p).split(path.sep).join('/'));
    }
  };
  await walk(root);
  return found.sort();
}

export async function scanBloodFolder(folder: string): Promise<BloodReport> {
  const root = path.resolve(folder);
  const files = await bloodFiles(root);
  const read = async (file: string): Promise<string> => {
    // Size check and read use one handle, so the file cannot be swapped between them.
    const handle = await fs.open(path.join(root, file), 'r');
    try {
      return (await handle.stat()).size <= MAX_FILE ? await handle.readFile('utf8') : '';
    } finally { await handle.close(); }
  };

  const pins = new Map<string, string>();
  const locks = new Map<string, { version: string | null; deps: string[] }>();
  const manifests = new Map<string, ReturnType<typeof parseManifest>>();
  const unaudited: string[] = [];
  for (const file of files) {
    const text = await read(file);
    const dir = path.posix.dirname(file);
    const name = path.posix.basename(file);
    if (name === 'package.lock') locks.set(dir, { version: lockedVersion(text), deps: parseManifest(text).deps });
    else if (name === 'package.blood' || name === 'workspace.blood') {
      const m = parseManifest(text);
      if (m.toolchain) pins.set(dir, m.toolchain);
      if (name === 'package.blood' || !manifests.has(dir)) manifests.set(dir, m);
    } else if (!TEST_FILE.test(file)) unaudited.push(...unauditedLines(text).map((line) => `${file}:${line}`));
  }

  /** The value for the nearest folder at or above `dir`, as Blood itself searches. */
  const nearest = <T>(map: Map<string, T>, dir: string): T | undefined => {
    for (let d = dir; ; d = path.posix.dirname(d)) {
      if (map.has(d)) return map.get(d);
      if (d === '.') return undefined;
    }
  };
  const projects: BloodProject[] = [...manifests].map(([dir, m]) => {
    const lock = nearest(locks, dir);
    return { folder: dir, version: nearest(pins, dir) ?? lock?.version ?? null, deps: [...new Set([...m.deps, ...(lock?.deps ?? [])])].sort(), nativeCode: m.nativeCode };
  });
  const checks = bloodChecks({ projects, unaudited });
  return { target: root, advisoriesDate: BLOOD_ADVISORIES_DATE, score: scoreChecks(checks), projects, checks };
}
