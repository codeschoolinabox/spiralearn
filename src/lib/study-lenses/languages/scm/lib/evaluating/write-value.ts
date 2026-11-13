import type Heap from './types/heap.js';
import type Value from './types/value.js';

/**
 * A value as MIT Scheme's `write` prints it, a compound procedure as the
 * machine describes it.
 */
export default function writeValue<TProcedure>(
	_value: Value<TProcedure>,
	_heap: Heap<TProcedure>,
	_describeProcedure: (_procedure: TProcedure) => string,
): string {
	throw new Error('not implemented — its slice writes the rules and tests');
}
