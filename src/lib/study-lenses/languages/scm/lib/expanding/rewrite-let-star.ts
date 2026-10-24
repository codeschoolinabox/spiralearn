import type AvoidNames from './types/avoid-names.js';
import type Piece from './types/piece.js';

/**
 * Rewrite one `let*` form by its R7RS § 7.3 template — (let ((name init)) (let* (rest …) body …)), or (let () body …) for no bindings — or
 * `null` when its shape does not match.
 */
export default function rewriteLetStar(
	_form: Piece,
	_avoid: AvoidNames,
): Piece | null {
	throw new Error('not implemented');
}
