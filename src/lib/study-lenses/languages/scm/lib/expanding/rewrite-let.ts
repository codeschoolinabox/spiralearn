import type AvoidNames from './types/avoid-names.js';
import type Piece from './types/piece.js';

/**
 * Rewrite one `let` form by its R7RS § 7.3 template — ((lambda (name …) body …) init …) — or
 * `null` when its shape does not match.
 */
export default function rewriteLet(
	_form: Piece,
	_avoid: AvoidNames,
): Piece | null {
	throw new Error('not implemented');
}
