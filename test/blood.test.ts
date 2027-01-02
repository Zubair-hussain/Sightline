import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as fs from 'node:fs';
import * as os from 'node:os';
import * as path from 'node:path';
import { scanBloodFolder } from '../src/engine/blood/local';
import { BLOOD_ADVISORIES, BLOOD_ADVISORIES_DATE } from '../src/engine/blood/advisories';
import { advisoriesFor, bloodServerCheck, compareVersions, lockedVersion, parseManifest, unauditedLines } from '../src/engine/blood/scan';

const LOCK = (version: string) => `Lock { deps: [ LockedDep { name: "sql", url: "https://github.com/anomalyco/blood.git", ref: "refs/tags/v${version}", rev: "abc", hash: "blake3:00", path: "pkg/sql" } ] }`;

async function inFolder(files: Record<string, string>, fn: (dir: string) => Promise<void> | void): Promise<void> {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'sightline-blood-'));
  try {
    for (const [name, text] of Object.entries(files)) {
      fs.mkdirSync(path.dirname(path.join(dir, name)), { recursive: true });
      fs.writeFileSync(path.join(dir, name), text);
    }
    await fn(dir);
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
}

test('a manifest gives the pinned version, dependencies and native code', () => {
  const m = parseManifest(`Package {
    name: "app" // toolchain: "9.9.9"
    toolchain: "0.0.28"
    deps: [
        Dep { name: "http", source: .Blood }
        Dep { name: "tls.awslc", source: .Git { url: "https://github.com/a/b" }, allow_ffi: true }
        // Dep { name: "ignored" }
    ]
  }`);
  assert.deepEqual(m, { toolchain: '0.0.28', deps: ['http', 'tls.awslc'], nativeCode: true });
  assert.deepEqual(parseManifest(LOCK('0.0.28')).deps, ['sql']);
});

test('a hostile manifest is read quickly', () => {
  const started = Date.now();
  parseManifest('Dep { '.repeat(300_000));
  assert.ok(Date.now() - started < 3000);
});

test('only Blood\'s own packages give the locked version', () => {
  assert.equal(lockedVersion(LOCK('0.0.27')), '0.0.27');
  assert.equal(lockedVersion(LOCK('0.0.27').replace('anomalyco/blood', 'someone/else')), null);
});

test('advisories follow their version ranges', () => {
  assert.ok(compareVersions('0.0.9', '0.0.10') < 0);
  const has = (version: string, id: string) => advisoriesFor(version).some((a) => a.id === id);
  assert.ok(has('0.0.28', 'GHSA-q227-638j-wvfx'));
  assert.ok(!has('0.0.29', 'GHSA-q227-638j-wvfx'));
  assert.ok(!has('0.0.15', 'GHSA-xmp2-4vp4-q4ch'), 'before the first affected version');
  assert.ok(has('0.0.16', 'GHSA-xmp2-4vp4-q4ch'));
  assert.equal(advisoriesFor('0.0.28')[0].severity, 'critical', 'most serious first');
  for (const a of BLOOD_ADVISORIES) assert.ok(compareVersions(a.last, a.fixed) < 0, a.id);
});

test('unaudited cryptography is found in code, not in comments or strings', () => {
  assert.deepEqual(unauditedLines('// tls.Unaudited\nprovide { crypto.Unaudited } {}\nlet s = "tls.Unaudited"\nprovide { tls.awslc.Live } {}'), [2]);
});

test('an old project fails, and package advisories count only for packages it uses', async () => {
  await inFolder({
    'workspace.blood': 'Workspace { members: ["app"] toolchain: "0.0.28" }',
    'app/package.blood': 'Package { name: "app" deps: [Dep { name: "sql.sqlite" }] }',
    'app/main.blood': 'fn main() {\n  provide { tls.Unaudited } {}\n}',
    'app/main_tests.blood': 'provide { crypto.Unaudited } {}',
  }, async (dir) => {
    const r = await scanBloodFolder(dir);
    const get = (id: string) => r.checks.find((c) => c.id === id);
    assert.equal(r.projects.find((p) => p.folder === 'app')?.version, '0.0.28', 'the version comes from the workspace');
    const found = get('blood.advisories.0.0.28');
    assert.equal(found?.status, 'fail');
    assert.ok(found?.items.some((i) => i.includes('GHSA-g7fm-gc7q-44g5')), 'sql.sqlite uses sql');
    assert.ok(!found?.items.some((i) => i.includes('pkg/quic')));
    assert.ok(get('blood.packages.0.0.28')?.items.some((i) => i.includes('pkg/quic')));
    assert.deepEqual(get('blood.unaudited')?.items, ['app/main.blood:2']);
  });
});

test('the version falls back to package.lock, and an unknown version is never called safe', async () => {
  await inFolder({ 'package.blood': 'Package { name: "a" }', 'package.lock': LOCK('0.0.30') }, async (dir) => {
    const r = await scanBloodFolder(dir);
    assert.equal(r.projects[0].version, '0.0.30');
  });
  await inFolder({ 'package.blood': 'Package { name: "a" }' }, async (dir) => {
    const r = await scanBloodFolder(dir);
    assert.equal(r.checks.find((c) => c.id === 'blood.pin')?.status, 'warn');
    assert.ok(!r.checks.some((c) => c.id.startsWith('blood.advisories')));
  });
  await inFolder({ 'readme.md': '' }, async (dir) => assert.equal((await scanBloodFolder(dir)).score, null));
});

test('a website gets a note only when its server says it is Blood, and its score does not change', () => {
  const note = bloodServerCheck('blood');
  assert.equal(note?.status, 'info');
  assert.equal(note?.weight, 0);
  for (const other of [undefined, '', 'nginx', 'cloudflare', 'bloodhound', 'blood-bank', 'my blood']) assert.equal(bloodServerCheck(other), null, String(other));
});

test('the advisory list is filled in, because an empty one would call every project safe', () => {
  assert.ok(BLOOD_ADVISORIES.length >= 44);
  assert.match(BLOOD_ADVISORIES_DATE, /^\d{4}-\d{2}-\d{2}$/);
});

test('a missing folder is an error, not an empty result', async () => {
  await inFolder({}, async (dir) => { await assert.rejects(scanBloodFolder(path.join(dir, 'missing')), /ENOENT/); });
});
