import type Value from './value.js';

/**
 * One cell of the heap: a pair's two slots. Frozen when it is allocated:
 * `set-car!` and `set-cdr!` put a new cell at the pair's id rather than write
 * this one.
 */
type HeapPair<TProcedure = never> = {
	readonly car: Value<TProcedure>;
	readonly cdr: Value<TProcedure>;
};

export default HeapPair;
