import type AvoidNames from './types/avoid-names.js';
import type Piece from './types/piece.js';

/**
 * Pick `count` distinct names from a stem — a stem that spells no introduced
 * free name — that occur neither in `avoid` nor anywhere in the form being
 * rewritten.
 */
export default function pickFreshNames(
	_stem: string,
	_count: number,
	_avoid: AvoidNames,
	_form: Piece,
): readonly string[] {
	throw new Error('not implemented');
}
