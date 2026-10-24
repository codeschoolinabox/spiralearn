import type { SexpSequence } from '../../lib/skimming/types.js';

import type Candidate from './types/candidate.js';

/**
 * Every leaf of a tree with its path, in document order — what a puzzle may
 * lift.
 */
export default function collectCandidates(
	_tree: SexpSequence,
): readonly Candidate[] {
	throw new Error('collectCandidates: not implemented');
}
