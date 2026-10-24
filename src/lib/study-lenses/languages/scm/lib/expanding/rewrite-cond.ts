import type AvoidNames from './types/avoid-names.js';
import type Piece from './types/piece.js';

/**
 * Rewrite one `cond` form by its R7RS § 7.3 template — nested ifs, a fresh
 * temporary for each `=>` clause and each test-only clause that is not last —
 * or `null` when its shape does not match.
 */
export default function rewriteCond(
	_form: Piece,
	_avoid: AvoidNames,
): Piece | null {
	throw new Error('not implemented');
}
