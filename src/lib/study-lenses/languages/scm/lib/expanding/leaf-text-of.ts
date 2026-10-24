import type Piece from './types/piece.js';

/**
 * A leaf piece's text, copied or minted, or `null` for a branch.
 */
export default function leafTextOf(_piece: Piece): string | null {
	throw new Error('not implemented');
}
