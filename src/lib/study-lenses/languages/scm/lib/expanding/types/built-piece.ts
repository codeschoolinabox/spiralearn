import type Origin from './origin.js';
import type Piece from './piece.js';

/**
 * A branch the expansion assembled from pieces.
 *
 * @remarks
 * A WRITTEN branch whose parts were expanded carries its own input path and
 * `rule: null`; a branch a rule introduced carries the written form's path and
 * that rule.
 */
type BuiltPiece = {
	readonly kind: 'built';
	readonly items: readonly Piece[];
	readonly origin: Origin;
};

export default BuiltPiece;
