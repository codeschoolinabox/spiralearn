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
 * - The ref returned and the cell are frozen; the heap is not, and `car` and
 *   `cdr` are shared as given, never frozen again. `set-car!` and `set-cdr!`
 *   never write a cell: they put a new one at its id
 *   ([`apply-primitive.ts`](./apply-primitive.ts)).
 */
export default function allocatePair<TProcedure>(
	heap: Heap<TProcedure>,
	car: Value<TProcedure>,
	cdr: Value<TProcedure>,
): PairReference {
	const id = heap.length;
	// eslint-disable-next-line functional/immutable-data -- allocation appends to the run's heap, the shelf's one mutable thing (DOCS.md § Structural constraints)
	heap.push(Object.freeze({ car, cdr }));
	return Object.freeze({ type: 'pair', id } as const);
}
