import type Piece from './types/piece.js';

/**
 * Whether some pieces form a well-formed body, checked one level deep —
 * definitions, then at least one expression, and no `.` leaf among them.
 */
export default function isBody(_body: readonly Piece[]): boolean {
	throw new Error('not implemented');
}
