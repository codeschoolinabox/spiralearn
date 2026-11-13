import type { Datum } from '../reading/types.js';

import type Heap from './types/heap.js';
import type Value from './types/value.js';

/**
 * The value a quoted datum denotes, its pairs allocated on the heap.
 *
 * @remarks
 * The rules, by the datum:
 *
 * - **an `integer` or `decimal` atom** — the number
 *   [`parse-number.ts`](./parse-number.ts) reads it as.
 * - **a `string` atom** — a string value holding the atom's text, which the
 *   reader has already decoded.
 * - **a `boolean` atom** — `#t` is true and `#f` false, the only two boolean
 *   lexemes the reader produces.
 * - **a `symbol` atom** — a symbol value named by the atom's text exactly as
 *   written, case and all.
 * - **the empty list** (`null`) — the empty-list value.
 * - **a pair** — a reference to a new cell whose car is the value its car
 *   denotes and whose cdr the value its cdr denotes. An improper tail is kept:
 *   `(1 . 2)` is one cell whose cdr is the number 2. A list headed by `quote`
 *   is data like any other: `''a` denotes the two-element list `(quote a)`.
 *
 * Allocation:
 *
 * - Every pair of the datum is one new cell, made with
 *   [`allocate-pair.ts`](./allocate-pair.ts); no other cell is made, and no
 *   existing cell is written. A cell is allocated once the values of both its
 *   car and its cdr exist, so no cell is ever written after it is made: the
 *   car's cells are made before the cdr's, and a pair's own cell after both —
 *   the order a walk from the car finishes them.
 * - Every call allocates: two calls on one datum make two structures, never
 *   sharing a cell.
 * - The datum is not changed.
 *
 * Every datum the reader produces is quoted: there is no failure. A datum
 * shape the reader does not produce is a defect, and throws.
 *
 * The walk keeps its own stack: a list of ten thousand elements, or a datum
 * nested ten thousand deep, is quoted without growing the JavaScript stack.
 */
export default function quoteDatum<TProcedure>(
	_datum: Datum,
	_heap: Heap<TProcedure>,
): Value<TProcedure> {
	throw new Error('not implemented — its slice writes the rules and tests');
}
