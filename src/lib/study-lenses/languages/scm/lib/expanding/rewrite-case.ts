import type AvoidNames from './types/avoid-names.js';
import type Piece from './types/piece.js';

/**
 * Rewrite one `case` form by its R7RS § 7.3 template — nested ifs over (memv key '(datum …)), a non-leaf key first bound to a fresh name — or
 * `null` when its shape does not match.
 */
export default function rewriteCase(
	_form: Piece,
	_avoid: AvoidNames,
): Piece | null {
	throw new Error('not implemented');
}
