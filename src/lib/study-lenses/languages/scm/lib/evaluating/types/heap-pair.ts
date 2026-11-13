import type Value from './value.js';

/**
 * One cell of the heap: a pair's two slots. Writable, because `set-car!` and
 * `set-cdr!` write them.
 */
type HeapPair<TProcedure = never> = {
	car: Value<TProcedure>;
	cdr: Value<TProcedure>;
};

export default HeapPair;
