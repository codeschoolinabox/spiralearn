import type Continuation from './continuation.js';

/**
 * The work waiting for values, innermost first, as a linked list: pushing and
 * popping make a new head and share the rest, so a state holds its stack in
 * one pointer and no step copies it.
 */
type ContinuationStack = {
	readonly head: Continuation;
	readonly tail: ContinuationStack;
} | null;

export default ContinuationStack;
