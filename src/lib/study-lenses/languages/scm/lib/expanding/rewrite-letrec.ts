import type AvoidNames from './types/avoid-names.js';
import type Piece from './types/piece.js';

/**
 * Rewrite one `letrec` form by its R7RS § 7.3 template — (let ((var
 * <undefined>) …) (let ((temp init) …) (set! var temp) …) (let () body …)),
 * the body wrapped in `(let () …)` as the one stated deviation, and
 * `(let () body …)` for no bindings — or `null` when its shape does not match.
 */
export default function rewriteLetrec(
	_form: Piece,
	_avoid: AvoidNames,
): Piece | null {
	throw new Error('not implemented');
}
