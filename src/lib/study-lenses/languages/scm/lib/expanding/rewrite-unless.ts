import type AvoidNames from './types/avoid-names.js';
import type Piece from './types/piece.js';

/**
 * Rewrite one `unless` form by its R7RS § 7.3 template — (if (not test) (begin result …)) — or
 * `null` when its shape does not match.
 */
export default function rewriteUnless(
	_form: Piece,
	_avoid: AvoidNames,
): Piece | null {
	throw new Error('not implemented');
}
