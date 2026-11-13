import type { SexpPath } from '../../skimming/types.js';

import type Residue from './residue.js';

/**
 * One run of source text with a single innermost owner and a single verdict —
 * the span→DOM seam.
 *
 * @remarks
 * A run-length encoding of the ownership index, plus the fault flag and the
 * residue verdict, each of which adds its own cuts. The prototype this replaces
 * cut at every span boundary and then searched the whole span list for each
 * run's innermost owner — correct, but O(runs × sexps). Here the index has
 * already decided every character, so this is linear, and it emits FEWER runs
 * because two adjacent runs that agree on everything merge instead of being
 * split by a boundary that changed nothing.
 *
 * Verified across the whole fixture corpus: the runs cover the source exactly —
 * no gaps, no overlaps, and concatenating their text reproduces the source.
 */
type SourceSegment = {
	readonly start: number;
	readonly end: number;
	readonly text: string;
	/** The innermost sexp covering this run, or `null` when nobody owns it. */
	readonly path: SexpPath | null;
	/** What the reader made of this run. */
	readonly residue: Residue;
	/** Covered by a source failure's span. */
	readonly broken: boolean;
};

export default SourceSegment;
