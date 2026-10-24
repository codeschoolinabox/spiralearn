import type Piece from './types/piece.js';

/**
 * Whether a `define`-headed piece is well formed, as R7RS § 5.3 writes it — a
 * leaf target other than `.` and exactly one expression other than the leaf
 * `.`, or a non-empty procedure target its formals check passes and a body.
 */
export default function isDefinition(_form: Piece): boolean {
	throw new Error('not implemented');
}
