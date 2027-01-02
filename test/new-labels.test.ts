import { test } from 'node:test';
import assert from 'node:assert/strict';
import { featureFor, isNew, keepForTabOnly, NEW_FEATURES, parseSeen } from '../web/lib/new-labels';

const SITE = 'https://sightaud.com';
const NOW = new Date('2026-12-29T12:00:00Z');
const shown = (seen: string[], now = NOW) => NEW_FEATURES.filter((f) => isNew(f, seen, now)).map((f) => f.id);

test('opening one feature removes only its own label', () => {
  const all = NEW_FEATURES.map((f) => f.id);
  assert.deepEqual(shown([]), all);
  for (const id of all) assert.deepEqual(shown([id]), all.filter((other) => other !== id));
});

test('only the feature itself counts as opened; making a sitemap clears nothing', () => {
  assert.equal(featureFor('/tools/og-checker/?url=a.com#top', SITE)?.id, 'og-checker');
  assert.equal(featureFor('https://search-lab.sightaud.com/google-indexing', SITE)?.id, 'google-indexing');
  for (const other of ['/', '/tools/sitemap-generator', '/news/old', 'https://evil.example/news', 'mailto:a@b.co', 'http://[']) {
    assert.equal(featureFor(other, SITE), null, other);
  }
});

test('a label ends after 180 days even when it was never opened', () => {
  assert.deepEqual(shown([], new Date('2027-06-07T23:00:00Z')).includes('package'), true);
  assert.deepEqual(shown([], new Date('2027-06-08T00:00:00Z')).includes('package'), false);
  assert.deepEqual(shown([], new Date('2028-01-01T00:00:00Z')), []);
});

test('damaged or outdated stored values are ignored', () => {
  assert.deepEqual(parseSeen(null), []);
  assert.deepEqual(parseSeen('{oops'), []);
  assert.deepEqual(parseSeen('{"news":1}'), []);
  assert.deepEqual(parseSeen('["news","removed-feature",7]'), ['news']);
});

test('European and unknown time zones keep it for the tab only', () => {
  for (const zone of ['Europe/Berlin', 'Europe/London', 'Atlantic/Canary', 'Asia/Nicosia', 'Arctic/Longyearbyen', undefined]) assert.equal(keepForTabOnly(zone), true, zone);
  for (const zone of ['America/New_York', 'Asia/Karachi']) assert.equal(keepForTabOnly(zone), false, zone);
});
