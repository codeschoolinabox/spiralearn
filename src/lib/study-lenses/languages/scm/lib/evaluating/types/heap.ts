import type HeapPair from './heap-pair.js';

/**
 * Every pair one run has allocated, indexed by its id. Owned by that run:
 * allocation appends, and nothing outside the run writes it.
 */
type Heap<TProcedure = never> = HeapPair<TProcedure>[];

export default Heap;
