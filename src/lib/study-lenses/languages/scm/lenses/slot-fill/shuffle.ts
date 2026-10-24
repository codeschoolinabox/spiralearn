import type RandomSeries from './types/random-series.js';

/**
 * Reorder a list by the series — the same order every time the same series is
 * given.
 */
export default function shuffle<Item>(
	_items: readonly Item[],
	_series: RandomSeries,
): readonly Item[] {
	throw new Error('shuffle: not implemented');
}
