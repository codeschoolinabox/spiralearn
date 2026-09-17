/**
 * @file The reader's public entry point — a whole Scheme source string in, the
 * datums it contains out, or a list of everything wrong with it.
 *
 * There are no barrel files in this tree, so this path IS the public surface a
 * consumer imports. Its two stages are `../lib/lexing/scan.ts` — a seam shared
 * with `skimming/`, one tier down — and `build.ts` beside this file; a consumer
 * may reach either but has no reason to.
 *
 * This file owns the two things neither stage does: merging the two failure
 * lists in source order, and freezing what it publishes. It does not freeze the
 * cells or the atoms — the structural stage froze each as it placed one,
 * because the datum graph's depth is the source's and nothing may recurse over
 * it. Everything else it freezes COMPLETELY: the result object, the four
 * containers, and every span and every failure, each to the bottom. A span
 * holds two position objects and a failure holds a span, so a one-level
 * `Object.freeze` would hand a consumer a mutable line number. The depth is
 * fixed by the type rather than by the source, which is exactly what makes a
 * recursive freeze safe here and forbidden over the graph.
 *
 * It takes ONE argument. There is nothing to configure and no code to inject,
 * so the only throw left is a source that is not a string.
 *
 * Structure: DOCS.md § Execution phases, Settle.
 */

import type { ReadResult } from './types.js';

/**
 * Read a whole source string into the sequence of datums it contains.
 *
 * @param source - The raw Scheme text, complete.
 * @returns On success, the datums with both span projections. On failure, every
 *   independent problem found, in source order, and NO DATUMS — reading is
 *   never partial.
 * @throws {TypeError} If `source` is not a string. A malformed CALL is an
 *   infrastructure fault, and this is the only one the module can meet; every
 *   malformed-source condition is a returned value.
 *
 * @remarks
 * DIVERGES FROM SCHEME DELIBERATELY: Scheme's `read` takes ONE datum from a
 * port. This one drains a whole string. It is not a port, holds no position
 * between calls, and has no end-of-file object.
 *
 * The result is plain nested data, never a syntax tree: a pair is the
 * two-element array `[car, cdr]`, the empty list is `null`, and an atom is the
 * record `{ k, l }` — what the lexical stage classified it as, and the text it was
 * written with. Nothing here turns `'42'` into the number 42. `'(1 2 3)` reads
 * as the two-element list `(quote (1 2 3))` and stops — nothing marks the inner
 * list as data, because that is the evaluator's question.
 *
 * Locations never sit on a datum. They reach a caller through `byPath` and
 * `byOffset` beside the datums, and through each failure's span.
 */
export default function read(_source: string): ReadResult {
	throw new Error('read: not implemented');
}
