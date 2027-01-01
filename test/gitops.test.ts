import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as path from 'node:path';
import { GRACE_MS, isProblem, judge, table, type Row, type Server } from '../deploy/gitops/check';
import { releaseNotes, releasePlan } from '../deploy/gitops/release';

const root = path.join(__dirname, '..', '..');
const read = (f: string) => readFileSync(path.join(root, f), 'utf8').replace(/\r\n/g, '\n');
const servers = JSON.parse(read('deploy/gitops/servers.json')) as Server[];

test('a new version is released once, with its own changelog text', () => {
  const log = '# Changelog\n\n## Unreleased\n\n- later\n\n## 1.2.0 — themes\n\n- one\n- two\n\n## 1.1.2 — old\n\n- old\n';
  assert.deepEqual(releasePlan('1.2.0', log, ['v1.1.1']), { publish: true, reason: 'v1.2.0 is new', notes: '- one\n- two' });
  assert.equal(releaseNotes(log, '1.2'), '', '1.2 is not 1.2.0');
  const no = (version: string, tags: string[]) => assert.equal(releasePlan(version, log, tags).publish, false, `${version} ${tags}`);
  no('1.2.0', ['v1.2.0']);
  no('1.1.2', ['v1.2.0']);
  no('1.1.2', ['v1.10.0']);
  no('1.3.0', []);
  no('1.2.0-beta.1', []);
});

test('a server is only called behind when it says so and had time to deploy', () => {
  const now = 1_800_000_000_000;
  assert.equal(judge('a', true, 0, now), 'in sync');
  assert.equal(judge('a', false, now - GRACE_MS + 1, now), 'deploying');
  assert.equal(judge('a', false, now - GRACE_MS - 1, now), 'behind');
  assert.equal(judge('', false, 0, now), 'unknown');
  assert.equal(judge(null, false, now, now), 'not answering');
});

test('a sleeping standby and an unknown version raise no alarm', () => {
  const row = (state: Row['state'], optional = false): Row => ({ name: 'API', host: 'X', version: '', paths: [], running: '', wanted: 'abcdef1234', state, optional });
  assert.ok(isProblem(row('behind')) && isProblem(row('not answering')));
  assert.ok(!isProblem(row('not answering', true)) && !isProblem(row('unknown')) && !isProblem(row('deploying')));
  assert.match(table([row('not answering', true)]), /asleep/);
  assert.match(table([row('behind')]), /❌ behind \| – \| abcdef1 \|/);
});

test('servers.json names every backend and the same files as each deploy workflow', () => {
  const backends = JSON.parse((JSON.parse(read('deploy/cloudflare/wrangler.jsonc').replace(/^\s*\/\/.*$/gm, '')) as { vars: { BACKENDS: string } }).vars.BACKENDS) as { url: string; standby?: boolean }[];
  for (const b of backends) {
    const server = servers.find((s) => s.version.startsWith(`${b.url}/`));
    assert.ok(server, `${b.url} is missing`);
    assert.equal(Boolean(server.optional), Boolean(b.standby), b.url);
  }
  for (const s of servers) {
    assert.ok(s.version.startsWith('https://') && s.paths.length, s.name);
    if (!s.workflow) continue;
    const text = read(`.github/workflows/${s.workflow}`);
    const block = /paths:\n((?: {6}- .*\n)+)/.exec(text)?.[1] ?? '';
    assert.deepEqual(block.trim().split('\n').map((l) => l.replace(/^\s*- '|'$/g, '')), s.paths, s.workflow);
    assert.match(text, /workflow_dispatch:/, `${s.workflow} must be startable by the check`);
  }
});

test('the Mac app always gets a signature, and is opened before it is published', () => {
  for (const f of ['release.yml', 'mac.yml']) {
    const text = read(`.github/workflows/${f}`);
    assert.match(text, /-c\.mac\.identity=- -c\.mac\.hardenedRuntime=false/, f);
    assert.match(text, /node deploy\/gitops\/test-mac\.ts/, f);
  }
  const names = /workflows: \[(.+)\]/.exec(read('.github/workflows/mac-retry.yml'))![1]!.split(', ');
  for (const [i, f] of ['ci.yml', 'mac.yml', 'release.yml'].entries()) assert.match(read(`.github/workflows/${f}`), new RegExp(`^name: ${names[i]}$`, 'm'));
});
