import { test } from 'node:test';
import assert from 'node:assert/strict';
import { loadHtml } from '../src/engine/html';
import { emptyAltCheck } from '../src/engine/seo';
import { scoreChecks, check } from '../src/engine/util';

const run = (body: string) => emptyAltCheck(loadHtml(`<body>${body}</body>`));

test('images with an empty alt are listed once each, as a notice', () => {
  const c = run('<img src="/logo.svg" alt=""><img src="/logo.svg" alt=" "><img src="/line.png" alt><img src="/cat.jpg" alt="A cat">')!;
  assert.equal(c.status, 'info');
  assert.match(c.detail, /^3 image/);
  assert.deepEqual(c.items, ['/logo.svg', '/line.png']);
});

test('described images and images with no alt at all are left to the main alt check', () => {
  assert.equal(run('<img src="/cat.jpg" alt="A cat"><img src="/dog.jpg">'), null);
  assert.equal(run('<p>No images</p>'), null);
});

test('an empty alt never changes the score', () => {
  const others = [check('a', 'A', 'pass'), check('b', 'B', 'fail')];
  assert.equal(scoreChecks([...others, run('<img src="/logo.svg" alt="">')!]), scoreChecks(others));
});
