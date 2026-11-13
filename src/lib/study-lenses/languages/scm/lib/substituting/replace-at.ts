import type TermPath from './types/term-path.js';
import type Term from './types/term.js';

/**
 * The expression with the sub-term at `path` replaced.
 */
export default function replaceAt(
	_expression: Term,
	_path: TermPath,
	_replacement: Term,
): Term {
	throw new Error('not implemented — its slice writes the rules and tests');
}
