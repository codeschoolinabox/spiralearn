import type Heap from '../evaluating/types/heap.js';

import type LambdaProcedure from './types/lambda-procedure.js';
import type Term from './types/term.js';

/**
 * An expression as text, its values written as Scheme prints them.
 */
export default function writeTerm(
	_term: Term,
	_heap: Heap<LambdaProcedure>,
): string {
	throw new Error('not implemented — its slice writes the rules and tests');
}
