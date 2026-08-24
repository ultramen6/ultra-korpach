'use strict';
// Basic statistics over arrays of finite numbers.

/**
 * Validate that xs is a non-empty array of finite numbers.
 * Throws instead of returning NaN so bad data fails loudly at the call site.
 */
function assertNumberArray(name, xs) {
  if (!Array.isArray(xs)) {
    throw new TypeError(`${name}() expects an array of numbers, got ${typeof xs}`);
  }
  if (xs.length === 0) {
    throw new RangeError(`${name}() expects a non-empty array`);
  }
  for (let i = 0; i < xs.length; i++) {
    if (typeof xs[i] !== 'number' || !Number.isFinite(xs[i])) {
      throw new TypeError(
        `${name}() expects an array of finite numbers: element at index ${i} is ${typeof xs[i]}`
      );
    }
  }
}

/**
 * Arithmetic mean of a non-empty array of finite numbers.
 *
 *   mean([1, 2, 3]) // 2
 *
 * @param {number[]} xs - values to average.
 * @returns {number} the mean.
 * @throws {TypeError} if xs is not an array of finite numbers.
 * @throws {RangeError} if xs is empty.
 */
function mean(xs) {
  assertNumberArray('mean', xs);
  let sum = 0;
  for (const x of xs) sum += x;
  return sum / xs.length;
}

/**
 * Median of a non-empty array of finite numbers. The input is not mutated.
 * For even-length arrays the median is the average of the two middle values.
 *
 *   median([1, 3, 2])    // 2
 *   median([1, 2, 3, 4]) // 2.5
 *
 * @param {number[]} xs - values to scan.
 * @returns {number} the median.
 * @throws {TypeError} if xs is not an array of finite numbers.
 * @throws {RangeError} if xs is empty.
 */
function median(xs) {
  assertNumberArray('median', xs);
  const sorted = [...xs].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 !== 0
    ? sorted[mid]
    : (sorted[mid - 1] + sorted[mid]) / 2;
}

/**
 * Population variance (divided by n) of a non-empty array of finite numbers.
 * For sample variance, divide the result by (n - 1) / n or use n - 1 directly.
 *
 *   variance([1, 2, 3, 4]) // 1.25
 *
 * @param {number[]} xs - values to measure.
 * @returns {number} the population variance.
 * @throws {TypeError} if xs is not an array of finite numbers.
 * @throws {RangeError} if xs is empty.
 */
function variance(xs) {
  assertNumberArray('variance', xs);
  const m = mean(xs);
  let acc = 0;
  for (const x of xs) acc += (x - m) * (x - m);
  return acc / xs.length;
}

module.exports = { mean, median, variance };
