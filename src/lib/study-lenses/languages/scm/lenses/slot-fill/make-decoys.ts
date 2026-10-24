import type Candidate from './types/candidate.js';
import type RandomSeries from './types/random-series.js';

/**
 * Texts for chips no slot wants — the tree's unlifted vocabulary first, then
 * the confusables.
 */
export default function makeDecoys(
	_candidates: readonly Candidate[],
	_slots: readonly Candidate[],
	_count: number,
	_series: RandomSeries,
): readonly string[] {
	throw new Error('makeDecoys: not implemented');
}
