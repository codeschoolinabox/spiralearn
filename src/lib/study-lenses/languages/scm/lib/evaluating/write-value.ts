import type Heap from './types/heap.js';
import type Value from './types/value.js';

/**
 * A value as MIT Scheme's `write` prints it, a compound procedure as the
 * machine describes it.
 *
 * @remarks
 * The rules, by the value — each as MIT/GNU Scheme 12.1 writes it, except
 * where a rule says otherwise:
 *
 * - **an exact integer** — in decimal, a `-` before a negative one.
 * - **an inexact real** — NaN is `+nan.0`, whatever its sign bit (MIT writes
 *   the sign, but which NaN JavaScript arithmetic gives is not portable);
 *   infinities are `+inf.0` and `-inf.0`; zero is `0.` and negative zero
 *   `-0.`. Any other is a `-` when negative, then its magnitude, written from
 *   its **digits** — the shortest decimal digit string that reads back as the
 *   same double, as JavaScript's `Number#toString` chooses them, `L` digits
 *   long — and its **point position** `n`, the magnitude being `0.digits ×
 *   10^n`. Its **positional form** is the digits with the point placed `n`
 *   digits in, padded with zeros, with no zero before the point nor after it:
 *   `n ≥ L` gives the digits, `n − L` zeros and a point (`3.`, `100.`,
 *   `1000000000000000.`); `0 < n < L` the digits with the point inside
 *   (`1.5`, `12345.678`); `n ≤ 0` a point, `−n` zeros and the digits (`.1`,
 *   `.0000001`). The positional form is written when it has 18 digits or
 *   fewer, counting, when `n ≤ 0`, the zero MIT leaves out before the point;
 *   otherwise the **scientific form**: the first digit, then a point and the
 *   rest when `L > 1`, then `e` and `n − 1` (`1e18`, `1.5e18`, `1e-18`,
 *   `1.5e-17`, `1.2345678901234568e20`). Stated limit: the digits are always
 *   JavaScript's, where MIT's are not always the shortest nor JavaScript's —
 *   for about one double in 280, it writes other digits that read back as the
 *   same double (`6.31e21` as `6.310000000000001e21`, `999999999999999.8` as
 *   `999999999999999.7`), and it writes a subnormal (below
 *   `2.2250738585072014e-308` in magnitude) with more digits than the shortest
 *   (`5e-324` as `4.9406564584124654e-324`). The layout rule above is MIT's
 *   for every double.
 * - **a boolean** — `#t` or `#f`.
 * - **a string** — in double quotes. The reader's seven escapes are written
 *   back as escapes: `"` as `\"`, `\` as `\\`, alarm (U+0007) `\a`, backspace
 *   (U+0008) `\b`, tab `\t`, newline `\n`, return `\r`. Every other control
 *   character — U+0000 to U+001F, U+007F, U+0080 to U+009F — is `\x`, its code
 *   in lower-case hexadecimal without leading zeros, and `;` (NUL `\x0;`, DEL
 *   `\x7f;`). Every other character as it is. Stated limit: MIT also escapes
 *   unassigned, private-use and format characters (U+00AD as `\xad;`, U+200B,
 *   U+2028, U+FEFF, U+E000 to U+F8FF), which are written here as they are.
 * - **a symbol** — its name exactly as it holds it. (MIT folds a symbol to
 *   lower case when it reads it; the shelf keeps the reader's text.)
 * - **the empty list** — `()`.
 * - **the unspecified value** — `#!unspecific`.
 * - **a primitive** — `#[compiled-procedure <name>]` (MIT's text names an
 *   address; this does not).
 * - **a pair** — a list in parentheses: the cars along the cdrs, each written
 *   by these rules, separated by single spaces; a tail that is not the empty
 *   list after ` . ` (`(1 . 2)`, `(a b . c)`). A list headed by `quote` is
 *   written as a list, never abbreviated (`(quote a)`). A pair reached twice
 *   is written twice (`((1) (1))`); only a cycle is the caller's to avoid.
 * - **any other value** — a machine's compound procedure, a value of no type
 *   the shelf names — exactly the text `describeProcedure` returns for it,
 *   wherever it stands. The shelf knows no machine: the form a machine's
 *   description takes is the machine's, and a machine's procedure must not
 *   carry a `type` the shelf names.
 *
 * Pure: the heap and the value are read, never written. The walk keeps its own
 * stack: a list of ten thousand elements, or one nested ten thousand deep, is
 * written without growing the JavaScript stack. A circular structure is not
 * detected — the caller must not pass one.
 */
export default function writeValue<TProcedure>(
	_value: Value<TProcedure>,
	_heap: Heap<TProcedure>,
	_describeProcedure: (_procedure: TProcedure) => string,
): string {
	throw new Error('not implemented — its slice writes the rules and tests');
}
