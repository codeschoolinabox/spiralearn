import type Piece from './types/piece.js';

/**
 * A branch piece's items as pieces — a copied branch's children copied at
 * their derived paths — or `null` for a leaf.
 */
export default function itemsOf(_piece: Piece): readonly Piece[] | null {
	throw new Error('not implemented');
}
