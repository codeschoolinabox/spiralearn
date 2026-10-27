import type BuiltPiece from './built-piece.js';
import type CopiedPiece from './copied-piece.js';
import type MintedLeaf from './minted-leaf.js';

/**
 * One node of a tree being expanded, carrying where it came from.
 *
 * @remarks
 * The working material between the input and the projection; never published.
 * Narrow on `kind`, each arm tested positively.
 */
type Piece = CopiedPiece | BuiltPiece | MintedLeaf;

export default Piece;
