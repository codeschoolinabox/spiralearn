import type Piece from './types/piece.js';

/**
 * Whether a piece is a well-formed formals list — one leaf other than `.`, or
 * a branch of leaves holding no `.` but, at most, one next-to-last, after at
 * least one leaf.
 */
export default function isFormals(_formals: Piece): boolean {
	throw new Error('not implemented');
}
