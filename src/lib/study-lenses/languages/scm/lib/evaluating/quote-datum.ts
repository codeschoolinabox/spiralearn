import type { Datum } from '../reading/types.js';

import type Heap from './types/heap.js';
import type Value from './types/value.js';

/**
 * The value a quoted datum denotes, its pairs allocated on the heap.
 */
export default function quoteDatum<TProcedure>(
	_datum: Datum,
	_heap: Heap<TProcedure>,
): Value<TProcedure> {
	throw new Error('not implemented — its slice writes the rules and tests');
}
