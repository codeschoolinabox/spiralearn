import type Piece from './types/piece.js';
import type WalkContext from './types/walk-context.js';

/**
 * Expand one sexp to completion: rewrite an admitted derived form to a fixed
 * point, then walk what it became by its head.
 */
export default function expandSexp(
	_piece: Piece,
	_context: WalkContext,
): Piece {
	throw new Error('not implemented');
}
