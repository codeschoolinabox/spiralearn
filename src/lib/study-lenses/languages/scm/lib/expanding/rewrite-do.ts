import type AvoidNames from './types/avoid-names.js';
import type Piece from './types/piece.js';

/**
 * Rewrite one `do` form by its R7RS § 7.3 template — a letrec loop of a fresh name over the variables, stepping each — or
 * `null` when its shape does not match.
 */
export default function rewriteDo(
	_form: Piece,
	_avoid: AvoidNames,
): Piece | null {
	throw new Error('not implemented');
}
