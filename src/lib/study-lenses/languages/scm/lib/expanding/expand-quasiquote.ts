import type ExpandCode from './types/expand-code.js';
import type Piece from './types/piece.js';
import type WalkContext from './types/walk-context.js';

/**
 * Walk a quasiquoted template by unquote level, expanding the code at level
 * zero and keeping every abbreviation as typed.
 */
export default function expandQuasiquote(
	_form: Piece,
	_context: WalkContext,
	_expandCode: ExpandCode,
): Piece {
	throw new Error('not implemented');
}
