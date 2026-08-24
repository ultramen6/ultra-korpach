'use strict';
// Test suite for the utility library. Run with `node test.js` from the repo root.
// Zero-dependency runner: every check is a named test; failures are collected
// and reported at the end, and the process exits non-zero if anything failed.

const assert = require('assert');
const s = require('./lib/string-utils');
const st = require('./lib/math-stats');

const tests = [];
function test(name, fn) {
  tests.push({ name, fn });
}

/** Assert that fn throws an error of expectedClass whose message contains expectedPart. */
function assertThrows(fn, expectedClass, expectedPart) {
  let error = null;
  try {
    fn();
  } catch (err) {
    error = err;
  }
  assert.notStrictEqual(error, null, 'expected an exception, but none was thrown');
  assert.ok(
    error instanceof expectedClass,
    `expected ${expectedClass.name}, got ${error.constructor.name}: ${error.message}`
  );
  if (expectedPart !== undefined) {
    assert.ok(
      String(error.message).includes(expectedPart),
      `message ${JSON.stringify(error.message)} does not mention ${JSON.stringify(expectedPart)}`
    );
  }
}

// ---------------------------------------------------------------------------
// Original pinned behaviors (must never change)
// ---------------------------------------------------------------------------

test('slugify lowercases and joins words with dashes', () => {
  assert.strictEqual(s.slugify('Hello World'), 'hello-world');
});

test('slugify does not leave leading or trailing dashes', () => {
  assert.strictEqual(s.slugify('Hi, World!'), 'hi-world');
  assert.strictEqual(s.slugify('  A B  '), 'a-b');
});

test('slugify of empty or punctuation-only input is an empty string', () => {
  assert.strictEqual(s.slugify(''), '');
  assert.strictEqual(s.slugify('!!!'), '');
});

test('capitalize uppercases the first character', () => {
  assert.strictEqual(s.capitalize('test'), 'Test');
});

test('truncate cuts at max characters and appends an ellipsis', () => {
  assert.strictEqual(s.truncate('abcdef', 4), 'abcd...');
});

test('truncate returns the text unchanged when it fits', () => {
  assert.strictEqual(s.truncate('abc', 10), 'abc');
  assert.strictEqual(s.truncate('abcdef', 6), 'abcdef');
});

test('truncate appends the ellipsis even when nothing is kept', () => {
  // Contract: keep up to `max` characters, then mark truncation with '...'.
  // The ellipsis does not count toward `max`.
  assert.strictEqual(s.truncate('abcdef', 0), '...');
});

test('truncate rejects a negative or non-finite max', () => {
  assertThrows(() => s.truncate('abcdef', -1), RangeError);
  assertThrows(() => s.truncate('abcdef', Infinity), RangeError);
  assertThrows(() => s.truncate('abcdef', NaN), RangeError);
});

test('truncate rejects a non-number max', () => {
  assertThrows(() => s.truncate('abcdef', undefined), TypeError);
  assertThrows(() => s.truncate('abcdef', '4'), TypeError);
});

test('camelCase joins space/underscore-separated words', () => {
  assert.strictEqual(s.camelCase('hello_world foo'), 'helloWorldFoo');
});

test('camelCase ignores leading and trailing separators', () => {
  assert.strictEqual(s.camelCase('_hello world_'), 'helloWorld');
});

test('camelCase normalizes inner casing of later words', () => {
  assert.strictEqual(s.camelCase('foo BAR'), 'fooBar');
});

test('camelCase collapses repeated separators and whitespace runs', () => {
  assert.strictEqual(s.camelCase('  spaced   --out--  '), 'spacedOut');
});

test('camelCase of empty or separator-only input is an empty string', () => {
  assert.strictEqual(s.camelCase(''), '');
  assert.strictEqual(s.camelCase('___'), '');
});

test('mean of [1, 2, 3] is 2', () => {
  assert.strictEqual(st.mean([1, 2, 3]), 2);
});

test('median sorts before picking the middle', () => {
  assert.strictEqual(st.median([1, 3, 2]), 2);
});

test('median of an even-length array is the average of the two middle values', () => {
  assert.strictEqual(st.median([1, 2, 3, 4]), 2.5);
});

test('median of two values is their average regardless of order', () => {
  assert.strictEqual(st.median([7, 3]), 5);
});

test('variance of constant data is 0', () => {
  assert.strictEqual(st.variance([2, 2, 2]), 0);
});

// ---------------------------------------------------------------------------
// Input validation (loud errors instead of silent NaN/garbage)
// ---------------------------------------------------------------------------

test('mean rejects a non-array', () => {
  assertThrows(() => st.mean('123'), TypeError, 'array');
});

test('mean rejects an empty array with RangeError', () => {
  assertThrows(() => st.mean([]), RangeError, 'non-empty');
});

test('mean rejects non-number elements and reports the index', () => {
  assertThrows(() => st.mean([1, '2', 3]), TypeError, 'index 1');
});

test('mean rejects null and NaN elements', () => {
  assertThrows(() => st.mean([1, null]), TypeError);
  assertThrows(() => st.mean([1, NaN]), TypeError);
});

test('median rejects empty arrays and non-numbers', () => {
  assertThrows(() => st.median([]), RangeError, 'non-empty');
  assertThrows(() => st.median([1, undefined, 3]), TypeError);
});

test('variance rejects empty arrays and non-numbers', () => {
  assertThrows(() => st.variance([]), RangeError, 'non-empty');
  assertThrows(() => st.variance(['x']), TypeError);
});

// ---------------------------------------------------------------------------
// Type guards: wrong argument types fail with clear TypeErrors
// ---------------------------------------------------------------------------

test('slugify rejects non-string input', () => {
  assertThrows(() => s.slugify(null), TypeError, 'string');
  assertThrows(() => s.slugify(42), TypeError, 'string');
});

test('capitalize rejects non-string input', () => {
  assertThrows(() => s.capitalize(undefined), TypeError, 'string');
  assertThrows(() => s.capitalize(123), TypeError, 'string');
});

test('camelCase rejects non-string input', () => {
  assertThrows(() => s.camelCase(null), TypeError, 'string');
  assertThrows(() => s.camelCase(['a']), TypeError, 'string');
});

test('truncate rejects non-string input', () => {
  assertThrows(() => s.truncate(123456, 2), TypeError, 'string');
});

// ---------------------------------------------------------------------------
// Coverage: pin correct behaviors that earlier tests did not exercise
// ---------------------------------------------------------------------------

test('capitalize keeps an empty string empty and preserves inner casing', () => {
  assert.strictEqual(s.capitalize(''), '');
  assert.strictEqual(s.capitalize('mIxEd'), 'MIxEd');
});

test('slugify keeps digits and collapses punctuation runs', () => {
  assert.strictEqual(s.slugify('Release 2.0'), 'release-2-0');
});

test('camelCase leaves a single word untouched', () => {
  assert.strictEqual(s.camelCase('hello'), 'hello');
  assert.strictEqual(s.camelCase('XMLHttpRequest'), 'XMLHttpRequest');
});

test('mean handles negatives and non-integers', () => {
  assert.strictEqual(st.mean([-1, -2, -3]), -2);
  assert.strictEqual(st.mean([0.5, 0.25]), 0.375);
});

test('median does not mutate its input', () => {
  const input = [3, 1, 2];
  assert.strictEqual(st.median(input), 2);
  assert.deepStrictEqual(input, [3, 1, 2]);
});

test('median of a longer odd-length array picks the middle after sorting', () => {
  assert.strictEqual(st.median([5, 1, 9, 3, 7]), 5);
});

test('variance computes population variance and is 0 for one element', () => {
  assert.strictEqual(st.variance([1, 2, 3, 4]), 1.25);
  assert.strictEqual(st.variance([7]), 0);
});

// ---------------------------------------------------------------------------

let failed = 0;
for (const { name, fn } of tests) {
  try {
    fn();
    console.log(`ok - ${name}`);
  } catch (err) {
    failed += 1;
    console.error(`not ok - ${name}`);
    console.error(`    ${err && err.message}`);
  }
}

console.log('');
if (failed > 0) {
  console.error(`${failed} of ${tests.length} tests failed`);
  process.exitCode = 1;
} else {
  console.log(`all ${tests.length} tests passed`);
}
