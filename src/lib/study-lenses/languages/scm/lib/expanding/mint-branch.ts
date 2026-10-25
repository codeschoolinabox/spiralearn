import type BuiltPiece from './types/built-piece.js';
import type Origin from './types/origin.js';
import type Piece from './types/piece.js';

/**
 * Make a frozen branch from pieces, with the origin it is to carry.
 *
 * @remarks
 * Returns `{ kind: 'built', items, origin }`, the piece frozen. `items` is a
 * new frozen array holding the given pieces in order, each by reference — never
 * the caller's array. `origin` is a new frozen `{ from, rule }`, an ordinary
 * object, holding the given origin's two fields. No items gives an empty
 * branch, `()`. It imports no sibling.
 *
 * Properties: for any list of pieces, `items` has their length, holds each
 * piece at its index by reference, and is not the given array.
 */
export default function mintBranch(
	_items: readonly Piece[],
	_origin: Origin,
): BuiltPiece {
	throw new Error('not implemented');
}
