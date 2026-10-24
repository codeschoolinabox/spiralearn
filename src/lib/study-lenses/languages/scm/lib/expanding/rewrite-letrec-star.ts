import type AvoidNames from './types/avoid-names.js';
import type Piece from './types/piece.js';

/**
 * Rewrite one `letrec*` form by its R7RS § 7.3 template — (let ((var
 * <undefined>) …) (set! var init) … (let () body …)) — or `null` when its
 * shape does not match.
 */
export default function rewriteLetrecStar(
	_form: Piece,
	_avoid: AvoidNames,
): Piece | null {
	throw new Error('not implemented');
}
