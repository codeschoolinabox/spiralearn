import type ExpandedResult from './types/expanded-result.js';
import type Piece from './types/piece.js';

type Projection = Omit<ExpandedResult, 'ok'>;

/**
 * Turn expanded pieces into the published shape — a skim-shaped tree, the
 * provenance of every node by output path, and the flags — frozen.
 */
export default function projectPieces(_pieces: readonly Piece[]): Projection {
	throw new Error('not implemented');
}
