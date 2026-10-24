import type { SexpSequence } from '../../lib/skimming/types.js';

import type Progress from './types/progress.js';
import type Puzzle from './types/puzzle.js';

/**
 * The puzzle's tree with every open slot's leaf replaced by the blank.
 */
export default function blankTree(
	_puzzle: Puzzle,
	_progress: Progress,
): SexpSequence {
	throw new Error('blankTree: not implemented');
}
