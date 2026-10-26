import type CopiedPiece from './types/copied-piece.js';
import type Piece from './types/piece.js';

/**
 * A branch piece's items as pieces — a copied branch's children copied at
 * their derived paths — or `null` for a leaf.
 *
 * @remarks
 * By the piece's kind, tested positively:
 *
 * - **copied**, its `sexp` an array: one new copied piece per element, in
 *   order — the element itself as `sexp` (the same value, never cloned),
 *   `from` the parent's `from`, a `.` and the element's index (`$.0` gives
 *   `$.0.0`, `$.0.1`, …), and `flag: null` whatever the parent's flag. An
 *   empty array gives an empty array.
 * - **copied**, its `sexp` a string: `null`.
 * - **built**: its own `items` array, the same reference.
 * - **minted**: `null`.
 *
 * Every piece it makes, and every array it makes, is frozen; the piece it is
 * handed, of any kind, and everything it holds, at every depth, are never
 * frozen or mutated. It never reads a span, a head or the walk context, and
 * imports no sibling.
 *
 * Properties: for any copied branch, the result has one item per element, the
 * item at index `i` holds the element at index `i` by reference, and its `from`
 * is the parent's `from` followed by `.i`.
 */
export default function itemsOf(piece: Piece): readonly Piece[] | null {
	if (piece.kind === 'built') {
		return piece.items;
	}
	if (piece.kind === 'copied' && typeof piece.sexp !== 'string') {
		const { from, sexp: children } = piece;
		return Object.freeze(
			children.map((sexp, index) =>
				Object.freeze({
					kind: 'copied',
					sexp,
					from: `${from}.${index}`,
					flag: null,
				} satisfies CopiedPiece),
			),
		);
	}
	return null;
}
