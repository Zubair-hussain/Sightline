/**
 * Blood audit (experimental). Blood (blood-lang.org) is a new, pre-alpha programming language whose
 * project publishes security advisories for nearly every release. This file reads Blood manifests and
 * compares the pinned version with those advisories. It reads no files and makes no requests.
 */
import { check } from '../util';
import { BLOOD_ADVISORIES, BLOOD_ADVISORIES_DATE } from './advisories';

export interface BloodAdvisory {
  id: string;
  severity: 'critical' | 'high' | 'medium' | 'low';
  title: string;
  /** First affected version, when the advisory names one. */
  from?: string;
  /** Last affected version. */
  last: string;
  fixed: string;
  /** Blood packages the advisory is about; empty for the compiler and its tools. */
  packages: string[];
}

export interface BloodManifest {
  /** Version pinned with `toolchain: "X.Y.Z"`. */
  toolchain: string | null;
  deps: string[];
  nativeCode: boolean;
}

export interface BloodProject {
  /** Folder relative to the scanned folder, "." for the folder itself. */
  folder: string;
  version: string | null;
  deps: string[];
  nativeCode: boolean;
}

export interface BloodFindings { projects: BloodProject[]; unaudited: string[] }

const SEVERITY = ['critical', 'high', 'medium', 'low'] as const;

/** Removes // comments and keeps strings, which may contain // in an address. */
export const withoutComments = (source: string): string =>
  source.replace(/"(?:\\.|[^"\\\n])*"|\/\/[^\n]*/g, (m) => (m.startsWith('"') ? m : ''));

export function parseManifest(source: string): BloodManifest {
  const text = withoutComments(source);
  return {
    toolchain: text.match(/\btoolchain:\s*"(\d+\.\d+\.\d+)"/)?.[1] ?? null,
    deps: [...new Set([...text.matchAll(/\b(?:Locked)?Dep\s*\{[^{}]*?\bname:\s*"([^"]+)"/g)].map((m) => m[1]))],
    nativeCode: /\ballow_ffi:\s*true\b/.test(text),
  };
}

/** The release that Blood's own packages are locked to in package.lock, or null. */
export function lockedVersion(lock: string): string | null {
  for (const [, dep] of withoutComments(lock).matchAll(/\bLockedDep\s*\{([^}]*)/g)) {
    if (!/github\.com[/:]anomalyco\/blood(\.git)?"/.test(dep)) continue;
    const v = dep.match(/refs\/tags\/v(\d+\.\d+\.\d+)"/)?.[1];
    if (v) return v;
  }
  return null;
}

export function compareVersions(a: string, b: string): number {
  const x = a.split('.').map(Number), y = b.split('.').map(Number);
  return x[0] - y[0] || x[1] - y[1] || x[2] - y[2];
}

/** Lines that use Blood's own unaudited cryptography or TLS. */
export function unauditedLines(source: string): number[] {
  return withoutComments(source).split('\n').flatMap((line, i) => (/\b(crypto|tls)\.Unaudited\b/.test(line.replace(/"(?:\\.|[^"\\])*"/g, '""')) ? [i + 1] : []));
}

export function advisoriesFor(version: string, list = BLOOD_ADVISORIES): BloodAdvisory[] {
  return list
    .filter((a) => compareVersions(version, a.last) <= 0 && (!a.from || compareVersions(version, a.from) >= 0))
    .sort((a, b) => SEVERITY.indexOf(a.severity) - SEVERITY.indexOf(b.severity) || a.id.localeCompare(b.id));
}

const label = (a: BloodAdvisory): string => `${a.severity.toUpperCase()} ${a.title} (fixed in ${a.fixed}) https://github.com/anomalyco/blood/security/advisories/${a.id}`;
const newest = (list: BloodAdvisory[]): string => list.map((a) => a.fixed).sort(compareVersions).at(-1) ?? '';

export function bloodChecks({ projects, unaudited }: BloodFindings): SL.Check[] {
  const checks: SL.Check[] = [];
  if (!projects.length) return [check('blood.found', 'Blood projects', 'info', 'No package.blood or workspace.blood file here, so there is nothing to check.', { weight: 0 })];

  const unpinned = projects.filter((p) => !p.version);
  checks.push(unpinned.length
    ? check('blood.pin', 'Blood version is pinned', 'warn', `${unpinned.length} of ${projects.length} project(s) do not say which Blood version they use, so they could not be compared with the advisories.`, { items: unpinned.map((p) => p.folder), fix: 'Run: blood toolchain use X.Y.Z' })
    : check('blood.pin', 'Blood version is pinned', 'pass', `${projects.length} project(s): ${[...new Set(projects.map((p) => p.version))].join(', ')}`));

  for (const version of [...new Set(projects.flatMap((p) => p.version ?? []))].sort(compareVersions)) {
    const own = projects.filter((p) => p.version === version);
    // "sql.sqlite" is built on "sql", so using it counts as using both.
    const used = new Set(own.flatMap((p) => p.deps).flatMap((d) => d.split('.').map((_, i, parts) => parts.slice(0, i + 1).join('.'))));
    const all = advisoriesFor(version);
    const applies = all.filter((a) => !a.packages.length || a.packages.some((p) => used.has(p)));
    const maybe = all.filter((a) => !applies.includes(a));
    const where = own.map((p) => p.folder).join(', ');
    const serious = applies.some((a) => a.severity === 'critical' || a.severity === 'high');
    checks.push(applies.length
      ? check(`blood.advisories.${version}`, `Known vulnerabilities in Blood ${version}`, serious ? 'fail' : 'warn', `${applies.length} published advisories affect this version (used in ${where}).`, { weight: 3, items: applies.map(label), fix: `Update to Blood ${newest(all)} or later, then rebuild: compiler bugs stay in programs that are already built.` })
      : check(`blood.advisories.${version}`, `Known vulnerabilities in Blood ${version}`, 'pass', `No advisory published by ${BLOOD_ADVISORIES_DATE} is known to affect this project (${where}).`, { weight: 3 }));
    if (maybe.length) checks.push(check(`blood.packages.${version}`, `Advisories for packages not listed in the project (Blood ${version})`, 'info', `${maybe.length} more advisories matter only if another dependency brings these packages in.`, { weight: 0, items: maybe.map((a) => `[${a.packages.join(', ')}] ${label(a)}`) }));
  }

  checks.push(unaudited.length
    ? check('blood.unaudited', 'Audited cryptography', 'fail', `${unaudited.length} place(s) use Blood's own cryptography or TLS, which nobody independent has audited.`, { weight: 2, items: unaudited, fix: 'Use crypto.awslc and tls.awslc, or end TLS in front of the program with Caddy, nginx or Cloudflare.' })
    : check('blood.unaudited', 'Audited cryptography', 'pass', 'No use of crypto.Unaudited or tls.Unaudited outside tests.', { weight: 2 }));

  const native = projects.filter((p) => p.nativeCode);
  if (native.length) checks.push(check('blood.ffi', 'Native code', 'info', 'These projects let a dependency run native code with all of the program\'s permissions (allow_ffi: true).', { weight: 0, items: native.map((p) => p.folder) }));
  return checks;
}

/**
 * For a website audit: a note when the server says it runs on Blood, otherwise null. Not every Blood
 * server sends this and a proxy can replace it, so its absence is never reported as "not Blood".
 */
export function bloodServerCheck(server: string | undefined): SL.Check | null {
  if (!/^blood\b(?!-)/i.test(server?.trim() ?? '')) return null;
  return check('sec.blood', 'Blood language server (experimental)', 'info',
    `The server says it runs on Blood, a pre-alpha programming language with ${BLOOD_ADVISORIES.length} security advisories published by ${BLOOD_ADVISORIES_DATE}. Its version is not visible from outside, so this does not mean the site is vulnerable.`,
    { weight: 0, fix: `Use Blood ${newest(BLOOD_ADVISORIES)} or later. To check the source code, run: sightline blood <folder>` });
}
