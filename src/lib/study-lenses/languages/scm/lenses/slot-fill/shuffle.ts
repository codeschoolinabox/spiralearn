import type RandomSeries from './types/random-series.js';

/**
 * Reorder a list by the series — the same order every time the same series is
 * given.
 *
 * @remarks
 * A Fisher–Yates shuffle that swaps from the back. For each position `i` from
 * the last down to the second (`i = n − 1, …, 1`), the draw `d = series(n − 1 −
 * i)` picks `j = ⌊d × (i + 1)⌋`, and the items at `i` and `j` change places. A
 * list of `n` items therefore asks for draws `0` to `n − 2`, each once and in
 * that order, and a list of zero or one item asks for none.
 *
 * A draw that is not a finite number in `[0, 1)` — `1`, `−0.1`, `NaN`,
 * `Infinity` — breaks the series' contract. It is read as `0` rather than
 * thrown on, so the result is still a reordering of the same items.
 *
 * Returns a new array, frozen shallowly. The list given is never changed, and
 * its items are neither copied nor frozen: they stay the caller's.
 */
export default function shuffle<Item>(
	_items: readonly Item[],
	_series: RandomSeries,
): readonly Item[] {
	throw new Error('shuffle: not implemented');
}
