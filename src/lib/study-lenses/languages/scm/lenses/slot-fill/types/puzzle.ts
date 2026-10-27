import type { SexpSequence } from '../../../lib/skimming/types.js';

import type Candidate from './candidate.js';
import type Chip from './chip.js';

/**
 * What the core builds from a tree, the controls and a series.
 *
 * @remarks
 * Frozen where the core built it. `tree` is the caller's tree, held by
 * reference and never walked to freeze — its depth is the program's.
 */
type Puzzle = {
	readonly tree: SexpSequence;
	/** The lifted candidates, in document order. */
	readonly slots: readonly Candidate[];
	/** One chip per slot, plus the decoys, shuffled. */
	readonly bank: readonly Chip[];
	/** How many candidates the tree held — every leaf of it. */
	readonly candidateCount: number;
};

export default Puzzle;
