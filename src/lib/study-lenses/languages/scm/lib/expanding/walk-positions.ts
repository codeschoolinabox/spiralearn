import type ExpandBodyCode from './types/expand-body-code.js';
import type ExpandCode from './types/expand-code.js';
import type Piece from './types/piece.js';
import type RuleName from './types/rule-name.js';
import type WalkContext from './types/walk-context.js';

/**
 * Walk a derived form that is not admitted by its positions — expanding its
 * expressions and bodies, never its binders, clause data or formals — or
 * flag it malformed.
 */
export default function walkPositions(
	_form: Piece,
	_rule: RuleName,
	_context: WalkContext,
	_expandCode: ExpandCode,
	_expandBody: ExpandBodyCode,
): Piece {
	throw new Error('not implemented');
}
