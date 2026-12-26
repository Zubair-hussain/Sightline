import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as fs from 'node:fs';
import * as path from 'node:path';
import { generateTestCases, testCasesToCsv } from '../src/engine/testcases';
import { reportWith } from './fixtures';

test('launch-day test case IDs are unique', () => {
  const ids = generateTestCases(reportWith({})).map((c) => c.id);
  assert.deepEqual(ids.filter((id, i) => ids.indexOf(id) !== i), []);
});

test('every check a test case relies on exists in the engine', () => {
  const src = fs.readFileSync(path.join(__dirname, '../../src/engine/testcases.ts'), 'utf8');
  const engine = ['security.ts', 'cloudflare.ts', 'website.ts', 'seo.ts', 'links.ts', 'hreflang.ts']
    .map((f) => fs.readFileSync(path.join(__dirname, '../../src/engine', f), 'utf8')).join('\n');
  const referenced = [...src.matchAll(/checks: \[([^\]]*)\]/g)].flatMap((m) => [...m[1].matchAll(/'((?:sec|cf)\.[a-z0-9.-]+)'/g)].map((x) => x[1]));
  const missing = [...new Set(referenced)].filter((id) => !engine.includes(`'${id}'`));
  assert.deepEqual(missing, []);
});

test('text from an audited site cannot run as a spreadsheet formula', () => {
  const evil = { id: 'T1', area: 'SEO', title: '=HYPERLINK("https://evil.example","x")', priority: 'high', type: 'auto', preconditions: '', steps: ['Open'], expected: '', status: 'fail', evidence: '@SUM(1)', notes: '+1' } as unknown as SL.TestCase;
  const csv = testCasesToCsv([evil]);
  assert.ok(csv.includes(`"'=HYPERLINK(""https://evil.example"",""x"")"`));
  assert.ok(csv.includes(`"'@SUM(1)"`) && csv.includes(`"'+1"`));
});
