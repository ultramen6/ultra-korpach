# testbed

Tiny string/stats utility library. Public API stays backward compatible.

Run checks: `npm test` (wraps `node test.js`).

## API

### lib/string-utils.js

| Function | Behavior | Errors |
| --- | --- | --- |
| `slugify(text)` | Lowercases, collapses every run of non-alphanumeric characters into one dash, trims boundary dashes. Non-ASCII letters are stripped, not transliterated. `'Hi, World!'` → `'hi-world'` | `TypeError` if `text` is not a string |
| `capitalize(word)` | Uppercases the first character, leaves the rest untouched. `''` → `''` | `TypeError` if `word` is not a string |
| `truncate(text, max)` | Keeps at most `max` characters and marks a cut with an appended `'...'`. The ellipsis does **not** count toward `max`; text that fits is returned unchanged. `'abcdef', 4` → `'abcd...'` | `TypeError` for non-string `text` or non-number `max`; `RangeError` if `max` is negative or non-finite |
| `camelCase(input)` | Joins words separated by whitespace/`-`/`_`. Boundary separators are ignored; later words get inner casing normalized before their first letter is uppercased; the first word keeps its casing. `'_foo BAR_'` → `'fooBar'` | `TypeError` if `input` is not a string |

### lib/math-stats.js

All three functions require a non-empty array of finite numbers (`TypeError`
otherwise, `RangeError` when the array is empty) so bad data fails loudly
instead of silently producing `NaN`.

| Function | Behavior |
| --- | --- |
| `mean(xs)` | Arithmetic mean. `[1, 2, 3]` → `2` |
| `median(xs)` | Middle value after sorting (input is never mutated); even-length arrays return the average of the two middle values. `[1, 2, 3, 4]` → `2.5` |
| `variance(xs)` | **Population** variance (divided by *n*). `[1, 2, 3, 4]` → `1.25`. For sample variance divide by *n* − 1 |

## Error policy

Invalid input throws `TypeError`/`RangeError` with messages that name the
function and offending argument (for arrays: the index of the first bad
element). Previously some invalid inputs returned garbage (`NaN`, shifted
capitalization, negative-length truncation); those cases now fail loudly —
this is the only intentional behavior change class.
