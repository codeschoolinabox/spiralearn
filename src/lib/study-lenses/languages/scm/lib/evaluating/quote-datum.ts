import isPair from '../reading/is-pair.js';
import type { Atom, Datum } from '../reading/types.js';

import allocatePair from './allocate-pair.js';
import parseNumber from './parse-number.js';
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
 * - The datum is read as it is: neither changed nor frozen by the walk.
 * - Every value it returns or puts in a cell is frozen, and so is every cell
 *   ([`allocate-pair.ts`](./allocate-pair.ts)).
 *
 * Every datum the reader produces is quoted: there is no failure. A datum
 * shape the reader does not produce is a defect, and throws.
 *
 * The walk keeps its own stack: a list of ten thousand elements, or a datum
 * nested ten thousand deep, is quoted without growing the JavaScript stack.
 */
export default function quoteDatum<TProcedure>(
	datum: Datum,
	heap: Heap<TProcedure>,
): Value<TProcedure> {
	// WHY two stacks: a recursive walk would grow the JavaScript stack with the
	// datum's depth; a pair's cell is made once both its slots' values exist.
	const tasks: (Datum | typeof COMBINE)[] = [datum];
	const values: Value<TProcedure>[] = [];
	/* eslint-disable functional/immutable-data -- the walk's own two stacks, local to the call */
	while (tasks.length > 0) {
		const task = tasks.pop();
		if (task === COMBINE) {
			const [car, cdr] = values.splice(-2);
			values.push(allocatePair(heap, car, cdr));
		} else if (task === undefined) {
			throw new Error(MALFORMED);
		} else if (isPair(task)) {
			if (task.length !== 2) {
				throw new Error(MALFORMED);
			}
			tasks.push(COMBINE, task[1], task[0]);
		} else {
			values.push(quoteLeaf<TProcedure>(task));
		}
	}
	/* eslint-enable functional/immutable-data -- the stacks are done with */
	return values[0];
}

const COMBINE = Symbol('combine');
const MALFORMED = 'quoteDatum: a datum shape the reader does not produce';

function quoteLeaf<TProcedure>(leaf: Atom | null): Value<TProcedure> {
	if (leaf === null) return Object.freeze({ type: 'empty-list' });
	if (leaf.k === 'integer' || leaf.k === 'decimal') return parseNumber(leaf);
	if (leaf.k === 'string') {
		return Object.freeze({ type: 'string', value: leaf.l });
	}
	if (leaf.k === 'boolean') {
		return Object.freeze({ type: 'boolean', value: leaf.l === '#t' });
	}
	if (leaf.k === 'symbol') {
		return Object.freeze({ type: 'symbol', name: leaf.l });
	}
	throw new Error(MALFORMED);
}
