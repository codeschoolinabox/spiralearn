import type AvoidNames from './types/avoid-names.js';
import type Piece from './types/piece.js';

/**
 * Rewrite one procedure `define` by R7RS § 5.3.1's equivalence — (define name
 * (lambda formals body …)) — or `null` when its shape does not match.
 */
export default function rewriteDefineProcedure(
	_form: Piece,
	_avoid: AvoidNames,
): Piece | null {
	throw new Error('not implemented');
}
