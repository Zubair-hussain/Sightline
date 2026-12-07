import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildIndex, search, tokenize } from '../lib/bm25';
import { SAMPLE_DOCS } from '../lib/corpus';
import { simulate, CTR_CURVE } from '../lib/simulate';
import { toSerp, TITLE_MAX } from '../lib/snippet';
import { clickability } from '../lib/clickability';
import { explain } from '../lib/explain';
import { parseInput } from '../lib/validate';

test('tokenize drops stop words and stems endings', () => {
  assert.deepEqual(tokenize('The audits of auditing'), ['audit', 'audit']);
});

test('BM25 puts the best matching page first and omits non-matches', () => {
  const hits = search(buildIndex(SAMPLE_DOCS), 'meta description length', 10);
  assert.equal(hits[0].doc.id, 'meta-description');
  assert.ok(hits.every((h) => h.score > 0));
  assert.equal(search(buildIndex(SAMPLE_DOCS), 'zzzzqqq', 10).length, 0);
});

test('long titles are truncated in the results page', () => {
  const s = toSerp({ ...SAMPLE_DOCS[0], title: 'A'.repeat(30) + ' ' + 'B'.repeat(60) }, 'a', 1);
  assert.ok(s.titleTruncated && s.title.length <= TITLE_MAX && s.title.endsWith('…'));
});

test('a missing description and an off-topic title lower clickability', () => {
  const good = clickability(toSerp(SAMPLE_DOCS[1], 'seo audit', 1), 'seo audit').score;
  const bad = clickability(toSerp({ ...SAMPLE_DOCS[1], title: 'Page', description: '' }, 'seo audit', 1), 'seo audit');
  assert.ok(bad.score < good && bad.reasons.length >= 2);
});

test('the simulation is repeatable and clicks never exceed impressions', () => {
  const a = simulate(SAMPLE_DOCS, ['seo audit', 'core web vitals'], 300, 7);
  const b = simulate(SAMPLE_DOCS, ['seo audit', 'core web vitals'], 300, 7);
  assert.deepEqual(a, b);
  assert.ok(a.pages.every((p) => p.clicks <= p.impressions));
  const top = a.pages.find((p) => p.avgPosition !== null && p.avgPosition < 1.5);
  assert.ok(top && top.ctr > CTR_CURVE[9]);
});

test('pages that never match get an explanation', () => {
  const r = simulate(SAMPLE_DOCS, ['seo audit'], 100, 1);
  const ex = explain(SAMPLE_DOCS, ['seo audit'], r);
  assert.equal(ex.find((e) => e.id === 'hello-world')?.verdict, 'invisible');
});

test('input is bounded and validated', () => {
  assert.ok('error' in parseInput({ queries: [] }));
  const ok = parseInput({ queries: ['a b'], searches: 999999 });
  assert.ok(!('error' in ok) && ok.searches === 5000);
});
