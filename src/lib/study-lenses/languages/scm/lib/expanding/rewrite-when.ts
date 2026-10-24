import type AvoidNames from './types/avoid-names.js';
import type Piece from './types/piece.js';

/**
 * Rewrite one `when` form by its R7RS § 7.3 template — (if test (begin result …)) — or
 * `null` when its shape does not match.
 */
export default function rewriteWhen(
	_form: Piece,
	_avoid: AvoidNames,
): Piece | null {
	throw new Error('not implemented');
}
