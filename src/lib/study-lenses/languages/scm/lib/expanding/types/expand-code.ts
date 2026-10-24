import type Piece from './piece.js';
import type WalkContext from './walk-context.js';

/**
 * Expand one expression to completion — the walk, handed to the parts of the
 * walk that must recurse into code, so no file imports the walk back.
 */
type ExpandCode = (piece: Piece, context: WalkContext) => Piece;

export default ExpandCode;
