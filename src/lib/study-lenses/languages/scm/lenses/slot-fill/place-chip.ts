import type { SexpPath } from '../../lib/skimming/types.js';

import type Placement from './types/placement.js';
import type Progress from './types/progress.js';
import type Puzzle from './types/puzzle.js';

/**
 * Put one chip in one slot, matching by text, and say what happened.
 */
export default function placeChip(
	_puzzle: Puzzle,
	_progress: Progress,
	_chipId: string,
	_slotPath: SexpPath,
): Placement {
	throw new Error('placeChip: not implemented');
}
