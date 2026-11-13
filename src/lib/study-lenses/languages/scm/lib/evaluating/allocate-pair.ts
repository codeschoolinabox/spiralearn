import type Heap from './types/heap.js';
import type PairReference from './types/pair-reference.js';
import type Value from './types/value.js';

/**
 * Append a new pair to the heap and return its ref.
 */
export default function allocatePair<TProcedure>(
	_heap: Heap<TProcedure>,
	_car: Value<TProcedure>,
	_cdr: Value<TProcedure>,
): PairReference {
	throw new Error('not implemented — its slice writes the rules and tests');
}
