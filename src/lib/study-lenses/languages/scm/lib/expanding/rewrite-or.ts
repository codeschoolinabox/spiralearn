import type AvoidNames from './types/avoid-names.js';
import type Piece from './types/piece.js';

/**
 * Rewrite one `or` form by its R7RS § 7.3 template — nested lets of a fresh temporary and an if, or #f for no operands — or
 * `null` when its shape does not match.
 */
export default function rewriteOr(
	_form: Piece,
	_avoid: AvoidNames,
): Piece | null {
	throw new Error('not implemented');
}
