import type Candidate from './types/candidate.js';
import type RandomSeries from './types/random-series.js';

/**
 * Lift a fraction of the candidates, chosen by the series, kept in document
 * order.
 */
export default function pickSlots(
	_candidates: readonly Candidate[],
	_fraction: number,
	_series: RandomSeries,
): readonly Candidate[] {
	throw new Error('pickSlots: not implemented');
}
