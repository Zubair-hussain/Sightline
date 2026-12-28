import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { FEEDBACK_KINDS, FEEDBACK_REPO, MAX_FEEDBACK_URL, feedbackUrl } from '../src/engine/feedback';

const root = path.join(__dirname, '..', '..');
const read = (f: string) => readFileSync(path.join(root, f), 'utf8').replace(/\r\n/g, '\n');
const params = (url: string | null) => new URL(url!).searchParams;

test('the interface and the engine build the same links', () => {
  assert.equal(read('renderer/src/feedback.ts'), read('src/engine/feedback.ts'));
});

test('every answer goes to a field that exists in the GitHub form', () => {
  for (const kind of FEEDBACK_KINDS.filter((k) => k !== 'question')) {
    const q = params(feedbackUrl({ kind, message: 'Hello', source: 'Web app', version: '1.0.0', check: 'Links', site: 'https://a.example' }));
    const form = read(`.github/ISSUE_TEMPLATE/${q.get('template')}`);
    for (const key of q.keys()) if (key !== 'template' && key !== 'title') assert.match(form, new RegExp(`^    id: ${key}$`, 'm'), `${kind}: ${key}`);
  }
});

test('a wrong result names the check and carries the text, app and version', () => {
  const q = params(feedbackUrl({ kind: 'wrong', message: 'Not "broken" & fine\nreally', source: 'Desktop app', version: '1.1.2', check: 'Broken links', site: 'https://a.example' }));
  assert.equal(q.get('title'), 'Broken links');
  assert.equal(q.get('check'), 'Broken links');
  assert.equal(q.get('why'), 'Not "broken" & fine\nreally\n\nSent from: Desktop app 1.1.2');
  assert.equal(q.get('url'), 'https://a.example');
});

test('a question opens a discussion, and nothing is shared that was not given', () => {
  const url = feedbackUrl({ kind: 'question', message: 'How?', source: 'Search Lab' })!;
  assert.ok(url.startsWith(`${FEEDBACK_REPO}/discussions/new?category=q-a`));
  assert.equal(params(feedbackUrl({ kind: 'bug', message: 'x', source: 'Web app' })).has('url'), false);
});

test('text cannot change where the link goes, and a long message is refused instead of cut', () => {
  const url = new URL(feedbackUrl({ kind: 'bug', message: 'x&template=evil.yml#/../..', source: 'Web app' })!);
  assert.equal(`${url.origin}${url.pathname}`, `${FEEDBACK_REPO}/issues/new`);
  assert.deepEqual(url.searchParams.getAll('template'), ['bug_report.yml']);
  assert.equal(feedbackUrl({ kind: 'bug', message: 'ا'.repeat(MAX_FEEDBACK_URL / 6), source: 'Web app' }), null);
});
