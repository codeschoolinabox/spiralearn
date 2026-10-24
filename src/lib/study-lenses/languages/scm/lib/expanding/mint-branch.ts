import type BuiltPiece from './types/built-piece.js';
import type Origin from './types/origin.js';
import type Piece from './types/piece.js';

/**
 * Make a frozen branch from pieces, with the origin it is to carry.
 */
export default function mintBranch(
	_items: readonly Piece[],
	_origin: Origin,
): BuiltPiece {
	throw new Error('not implemented');
}
