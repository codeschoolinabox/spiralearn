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
 * object, holding the given origin's two fields. The given pieces, array and
 * origin are never frozen or mutated, at any depth. No items gives an empty
 * branch, `()`. It imports no sibling.
 *
 * Properties: for any list of pieces, `items` has their length, holds each
 * piece at its index by reference, and is not the given array.
 */
export default function mintBranch(
	items: readonly Piece[],
	origin: Origin,
): BuiltPiece {
	return Object.freeze({
		kind: 'built',
		items: Object.freeze([...items]),
		origin: Object.freeze({ from: origin.from, rule: origin.rule }),
	} satisfies BuiltPiece);
}
