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
	items: readonly Item[],
	series: RandomSeries,
): readonly Item[] {
	const reordered = Array.from(items);

	for (let place = reordered.length - 1; place >= 1; place -= 1) {
		const draw = readDraw(series, reordered.length - 1 - place);
		swapPlaces(reordered, place, pickPlace(draw, place));
	}

	return Object.freeze(reordered);
}

// A draw that breaks the series' contract is read as 0, so the result is still
// a reordering of the same items.
function readDraw(series: RandomSeries, index: number): number {
	const draw = series(index);
	return Number.isFinite(draw) && draw >= 0 && draw < 1 ? draw : 0;
}

// A draw below 1 times `place + 1` stays below `place + 1` in floating point
// too, so the floor is a place still to be filled.
function pickPlace(draw: number, place: number): number {
	return Math.floor(draw * (place + 1));
}

function swapPlaces<Item>(list: Item[], first: number, second: number): void {
	const held = list[first];
	list[first] = list[second];
	list[second] = held;
}
