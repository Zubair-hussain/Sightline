import { test } from 'node:test';
import assert from 'node:assert/strict';
import { SAMPLE_DOCS } from '../lib/corpus';
import { explain } from '../lib/explain';
import { simulate } from '../lib/simulate';
import { buildTrace } from '../lib/trace';

test('the live steps report the numbers of the run they describe', () => {
  const queries = ['seo audit', 'zzzzqqq'];
  const result = simulate(SAMPLE_DOCS, queries, 500);
  const steps = buildTrace(SAMPLE_DOCS, queries, result, explain(SAMPLE_DOCS, queries, result));
  assert.equal(result.queries.reduce((n, q) => n + q.clicks, 0), result.pages.reduce((n, p) => n + p.clicks, 0));
  assert.ok(steps[0].detail.startsWith(`${SAMPLE_DOCS.length} pages`));
  assert.ok(steps.some((s) => s.label.includes('500 simulated searchers') && s.detail.startsWith(`${result.queries[0].clicks} clicks`)));
  assert.ok(steps.some((s) => s.detail === 'No page contains these words'));
  assert.equal(steps.length, 6, 'a phrase with no results sends no searchers');
});
