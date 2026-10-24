import type Piece from './types/piece.js';

/**
 * Whether a piece is a well-formed binding list — a branch, possibly empty,
 * whose every item is a two-item branch of a leaf other than `.` and an init
 * other than the leaf `.`.
 */
export default function isBindings(_bindings: Piece): boolean {
	throw new Error('not implemented');
}
