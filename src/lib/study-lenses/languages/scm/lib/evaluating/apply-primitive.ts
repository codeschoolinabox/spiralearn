import type Heap from './types/heap.js';
import type PrimitiveName from './types/primitive-name.js';
import type PrimitiveOutcome from './types/primitive-outcome.js';
import type Value from './types/value.js';

/**
 * Apply a primitive to its arguments, reading and writing the heap.
 */
export default function applyPrimitive<TProcedure>(
	_name: PrimitiveName,
	_arguments: readonly Value<TProcedure>[],
	_heap: Heap<TProcedure>,
): PrimitiveOutcome<TProcedure> {
	throw new Error('not implemented — its slice writes the rules and tests');
}
