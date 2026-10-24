import type { SexpSequence } from '../../lib/skimming/types.js';

import type Controls from './types/controls.js';
import type Puzzle from './types/puzzle.js';
import type RandomSeries from './types/random-series.js';

/**
 * Build a puzzle from a skimmed tree, the two controls and a random series.
 */
export default function buildPuzzle(
	_tree: SexpSequence,
	_controls: Controls,
	_series: RandomSeries,
): Puzzle {
	throw new Error('buildPuzzle: not implemented');
}
