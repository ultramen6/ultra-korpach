'use strict';
// String utilities.

/** Throws a descriptive TypeError when value is not a string. */
function assertString(fnName, value) {
  if (typeof value !== 'string') {
    throw new TypeError(`${fnName}() expects a string, got ${typeof value}`);
  }
}

/** Throws a descriptive TypeError when value is not a number. */
function assertNumber(fnName, value, argName) {
  if (typeof value !== 'number') {
    throw new TypeError(`${fnName}() expects ${argName} to be a number, got ${typeof value}`);
  }
}

/**
 * Convert free text into a URL-friendly slug: lowercased, every run of
 * non-alphanumeric characters collapsed into one dash, boundary dashes
 * trimmed. Non-ASCII letters are stripped rather than transliterated.
 *
 *   slugify('Hello, World!') // 'hello-world'
 *
 * @param {string} text - input text.
 * @returns {string} the slug; empty when nothing alphanumeric remains.
 * @throws {TypeError} if text is not a string.
 */
function slugify(text) {
  assertString('slugify', text);
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

/**
 * Uppercase the first character of a word, leaving the rest untouched.
 *
 *   capitalize('test') // 'Test'
 *
 * @param {string} word - word to capitalize.
 * @returns {string} the capitalized word ('' stays '').
 * @throws {TypeError} if word is not a string.
 */
function capitalize(word) {
  assertString('capitalize', word);
  return word.charAt(0).toUpperCase() + word.slice(1);
}

/**
 * Shorten text for display: keep at most `max` characters and mark the cut
 * with an appended ellipsis. The ellipsis does not count toward `max`.
 *
 *   truncate('abcdef', 4) // 'abcd...'
 *   truncate('abc', 10)   // 'abc'
 *
 * @param {string} text - text to shorten.
 * @param {number} max - number of characters to keep before the ellipsis.
 * @returns {string} the unchanged text when it fits, else the kept part + '...'.
 * @throws {TypeError} if text is not a string or max is not a number.
 * @throws {RangeError} if max is negative or not finite.
 */
function truncate(text, max) {
  assertString('truncate', text);
  assertNumber('truncate', max, 'max');
  if (!Number.isFinite(max) || max < 0) {
    throw new RangeError(`truncate() expects a non-negative finite max, got ${max}`);
  }
  if (text.length <= max) return text;
  return text.slice(0, max) + '...';
}

/**
 * Join words separated by whitespace, dashes or underscores into camelCase.
 * Separators at either end are ignored, later words have their inner casing
 * normalized before their first letter is uppercased; the first word keeps
 * its original casing.
 *
 *   camelCase('hello_world foo') // 'helloWorldFoo'
 *   camelCase('_foo BAR_')       // 'fooBar'
 *
 * @param {string} input - words to join.
 * @returns {string} the camelCase result ('' for empty/separator-only input).
 * @throws {TypeError} if input is not a string.
 */
function camelCase(input) {
  assertString('camelCase', input);
  const words = input.split(/[\s_-]+/).filter(Boolean);
  let out = words[0] || '';
  for (let i = 1; i < words.length; i++) {
    out += capitalize(words[i].toLowerCase());
  }
  return out;
}

module.exports = { slugify, capitalize, truncate, camelCase };
