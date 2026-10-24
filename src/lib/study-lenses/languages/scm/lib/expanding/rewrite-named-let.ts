import type AvoidNames from './types/avoid-names.js';
import type Piece from './types/piece.js';

/**
 * Rewrite one `named-let` form by its R7RS § 7.3 template — ((letrec ((tag (lambda (name …) body …))) tag) init …) — or
 * `null` when its shape does not match.
 */
export default function rewriteNamedLet(
	_form: Piece,
	_avoid: AvoidNames,
): Piece | null {
	throw new Error('not implemented');
}
