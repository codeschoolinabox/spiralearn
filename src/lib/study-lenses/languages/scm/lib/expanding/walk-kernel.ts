import type ExpandBodyCode from './types/expand-body-code.js';
import type ExpandCode from './types/expand-code.js';
import type Piece from './types/piece.js';
import type WalkContext from './types/walk-context.js';

/**
 * Walk one kernel form by its own shape — expanding its expressions and
 * bodies, never its formals, binders or quoted datum — or flag it malformed.
 */
export default function walkKernel(
	_form: Piece,
	_context: WalkContext,
	_expandCode: ExpandCode,
	_expandBody: ExpandBodyCode,
): Piece {
	throw new Error('not implemented');
}
