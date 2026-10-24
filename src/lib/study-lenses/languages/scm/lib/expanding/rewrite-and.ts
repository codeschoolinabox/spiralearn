import type AvoidNames from './types/avoid-names.js';
import type Piece from './types/piece.js';

/**
 * Rewrite one `and` form by its R7RS § 7.3 template — (if test (and rest …)
 * #f), the last operand alone, #t for none — or `null` when its shape does
 * not match.
 */
export default function rewriteAnd(
	_form: Piece,
	_avoid: AvoidNames,
): Piece | null {
	throw new Error('not implemented');
}
