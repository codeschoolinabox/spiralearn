import shuffle from './shuffle.js';
import type Candidate from './types/candidate.js';
import type RandomSeries from './types/random-series.js';

/**
 * Lift a fraction of the candidates, chosen by the series, kept in document
 * order.
 *
 * @remarks
 * How many is the count rule, whose home is the README
 * ([§ What crosses the boundary](./README.md#what-crosses-the-boundary)). Its
 * "rounded half-up" is read from the product `fraction × candidates` taken to
 * twelve significant digits, so `0.29 × 50`, which floating point makes
 * `14.499999999999998`, reads as `14.5` and lifts 15. That is exact for every
 * product of at most twelve significant digits — a fraction with a few decimal
 * places over any realistic program; a longer product is rounded at its
 * twelfth digit first. A half always rounds up: `0.5 × 5` lifts 3.
 *
 * Which: at a count of 0 the series is not read. Otherwise the whole list is
 * reordered by the series with [`shuffle`](./shuffle.ts), and the slots are the
 * candidates at the first `count` positions of that order. The order does not
 * depend on the count, so for the same candidates and series the slots at one
 * fraction are among the slots at any higher fraction.
 *
 * The slots come back in the order the candidates were given — document order,
 * for a list from `collectCandidates` — each the candidate record at its chosen
 * position, in a new array frozen shallowly.
 *
 * The fraction is one the entry has checked: a finite number in `[0, 1]`
 * ([`buildPuzzle`](./build-puzzle.ts)).
 */
export default function pickSlots(
	candidates: readonly Candidate[],
	fraction: number,
	series: RandomSeries,
): readonly Candidate[] {
	const count = countSlots(fraction, candidates.length);

	if (count === 0) {
		return Object.freeze([]);
	}

	const lifted = new Set(
		rankPositions(candidates.length, series).slice(0, count),
	);

	return Object.freeze(
		candidates.filter((_candidate, position) => lifted.has(position)),
	);
}

// The product is read to twelve significant digits first, so floating point's
// 14.499999999999998 for 0.29 × 50 reads as the 14.5 it is written as.
function countSlots(fraction: number, total: number): number {
	if (fraction <= 0 || total === 0) {
		return 0;
	}

	const product = Number((fraction * total).toPrecision(12));
	const rounded = Math.floor(product + 0.5);
	return Math.min(total, Math.max(1, rounded));
}

// The positions are reordered, never the records: a record given twice sits at
// two positions and counts once at each.
function rankPositions(total: number, series: RandomSeries): readonly number[] {
	const positions = Array.from(
		{ length: total },
		(_unused, position) => position,
	);
	return shuffle(positions, series);
}
