/**
 * @file The reader's public entry point — a whole Scheme source string in, the
 * datums it contains out, or a list of everything wrong with it.
 *
 * There are no barrel files in this tree, so this path IS the public surface a
 * consumer imports. `scan.ts` and `build.ts` are its two stages; a consumer may
 * reach them but has no reason to.
 *
 * This file owns the three things neither stage does: resolving a caller's
 * partial enlivener set against the module's defaults — checking its SHAPE, and
 * throwing on a malformed call before any character is read — merging the two
 * failure lists in source order, and freezing the containers it publishes. It
 * does not freeze the cells: the structural stage froze each as it placed it,
 * because that is the only stage knowing which objects are its own. There is no
 * deep-freeze traversal anywhere — every object is frozen by whoever made it —
 * and what an enlivener returned is never frozen by anyone.
 *
 * Structure: DOCS.md § Execution phases, phases 1 and 5.
 */

import type { ReadOptions, ReadResult } from './types.js';

/**
 * Read a whole source string into the sequence of datums it contains.
 *
 * @param source - The raw Scheme text, complete.
 * @param options - Optional factories, any subset; the rest fall back to the
 *   module's own.
 * @returns On success, the datums with both span projections. On failure, every
 *   independent problem found, in source order, and NO DATUMS — reading is
 *   never partial.
 * @throws {Error} If `source` is not a string, or an `enliveners` entry is not a
 *   function. A malformed CALL is an infrastructure fault; every
 *   malformed-source condition is a returned value, a factory's own exception
 *   included.
 *
 * @remarks
 * DIVERGES FROM SCHEME DELIBERATELY: Scheme's `read` takes ONE datum from a
 * port. This one drains a whole string. It is not a port, holds no position
 * between calls, and has no end-of-file object.
 *
 * The result is plain nested data, never a syntax tree: a pair is the
 * two-element array `[car, cdr]`, a symbol is a bare string, a string literal
 * is a one-key box, and the empty list is `null`. `'(1 2 3)` reads as the two-element list `(quote (1 2 3))` and
 * stops — nothing marks the inner list as data, because that is the evaluator's
 * question.
 *
 * Locations never sit on a datum. They reach a caller through `byPath` and
 * `byOffset` beside the datums, and through each failure's span.
 */
export default function read(
	_source: string,
	_options?: ReadOptions,
): ReadResult {
	throw new Error('read: not implemented');
}
