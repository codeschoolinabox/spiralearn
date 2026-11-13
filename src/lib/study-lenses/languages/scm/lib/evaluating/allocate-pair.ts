import type Heap from './types/heap.js';
import type PairReference from './types/pair-reference.js';
import type Value from './types/value.js';

/**
 * Append a new pair to the heap and return its ref.
 *
 * @remarks
 * The rules:
 *
 * - The new cell goes at the end of the heap; its id is its index, the heap's
 *   length before the call. Ids are never reused, so the first pair of a run
 *   is 0 and each next one is one more.
 * - The cell is a new object holding `car` and `cdr` as given — the same
 *   objects, not copies. The shelf's own values never change, so for them the
 *   difference cannot be seen; a machine's compound procedure is opaque to the
 *   shelf, which could not copy it faithfully, and the machine tells its
 *   procedures apart by identity — what goes in with `cons` comes out of
 *   `car` as the same object.
 * - The heap is the only thing written: no existing cell changes, and the
 *   values passed in are not touched.
 * - Every call allocates: two calls with equal arguments make two pairs, never
 *   `eq?` to each other.
 */
export default function allocatePair<TProcedure>(
	_heap: Heap<TProcedure>,
	_car: Value<TProcedure>,
	_cdr: Value<TProcedure>,
): PairReference {
	throw new Error('not implemented — its slice writes the rules and tests');
}
