import type TermPath from './types/term-path.js';
import type Term from './types/term.js';

/**
 * The path of the next sub-term applicative order rewrites, or `null` when the
 * expression is a value.
 */
export default function findRedex(_expression: Term): TermPath | null {
	throw new Error('not implemented — its slice writes the rules and tests');
}
