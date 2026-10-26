import type { SexpSequence } from '../../lib/skimming/types.js';

import collectCandidates from './collect-candidates.js';
import makeDecoys from './make-decoys.js';
import pickSlots from './pick-slots.js';
import shuffle from './shuffle.js';
import type Candidate from './types/candidate.js';
import type Chip from './types/chip.js';
import type Controls from './types/controls.js';
import type Puzzle from './types/puzzle.js';
import type RandomSeries from './types/random-series.js';

type Primitive = string | number | bigint | boolean | symbol | null | undefined;

/**
 * Build a puzzle from a skimmed tree, the two controls and a random series.
 *
 * @remarks
 * The controls are checked first, before any draw: a `RangeError` whose
 * message names the field — `fraction` or `decoys` — and then its value, when
 * the fraction is not a finite number in `[0, 1]` (`NaN`, `Infinity`, `-0.1`,
 * `1.1`, `'0.5'`), or the decoy count is not a whole number, zero or more
 * (`-1`, `2.5`, `NaN`, `Infinity`); any whole number is accepted, however
 * large (`Number.isInteger`). The fraction is checked before the count.
 * Nothing is clamped or defaulted. The value is shown as `String(value)` for a
 * number, a bigint, a boolean, a symbol, `null` or `undefined`, quoted for a
 * string (`"0.5"`), and by its kind for anything else (`[object Object]`, `[object Function]`), so a
 * value with no string form still ends in the `RangeError`.
 *
 * A series that answers outside `[0, 1)` is not a control: it is read as
 * `shuffle` reads it, and never throws.
 *
 * Then, in order:
 *
 * 1. the candidates — [`collectCandidates`](./collect-candidates.ts) of the
 *    tree;
 * 2. the slots — [`pickSlots`](./pick-slots.ts) of the candidates, the
 *    fraction and the lifting part of the series;
 * 3. the decoys — [`makeDecoys`](./make-decoys.ts) of the candidates, the
 *    slots, the decoy count and the decoys' part of the series;
 * 4. the bank — the slots' texts in document order, then the decoys in their
 *    order, reordered by the dealing part of the series with
 *    [`shuffle`](./shuffle.ts); the chip at each place `i` of that order is
 *    `{ id: 'chip-<i>', text }`, so an id says where a chip lies, never what it
 *    is.
 *
 * The series is read in three parts that never overlap, fixed in advance: the
 * lifting part's draw `i` is `series(3i)`, the decoys' part's draw `i` is
 * `series(3i + 1)`, and the dealing part's draw `i` is `series(3i + 2)`. So the
 * decoy count never moves a slot, and raising the fraction only adds slots.
 *
 * The puzzle is `{ tree, slots, bank, candidateCount }`, where `tree` is the
 * tree given, by reference — read, but never frozen — and `candidateCount`
 * is how many candidates it held. The puzzle, the bank and each chip are frozen
 * shallowly, and the slots are frozen as `pickSlots` returns them.
 */
export default function buildPuzzle(
	tree: SexpSequence,
	controls: Controls,
	series: RandomSeries,
): Puzzle {
	// Read once, so the values checked are the values used.
	const { fraction, decoys: decoyCount } = controls;
	checkControls(fraction, decoyCount);
	const candidates = collectCandidates(tree);
	const slots = pickSlots(candidates, fraction, partOfSeries(series, LIFTING));
	const decoys = makeDecoys(
		candidates,
		slots,
		decoyCount,
		partOfSeries(series, DECOYS),
	);
	const bank = dealBank(slots, decoys, partOfSeries(series, DEALING));
	return settle(tree, slots, bank, candidates.length);
}

// Each choice owns the draws at its offset among every three, so the parts
// never overlap and no choice's count of draws moves another's.
const LIFTING = 0;
const DECOYS = 1;
const DEALING = 2;
const PARTS = 3;

// The entry's boundary: the fraction is checked before the count, and nothing
// is clamped or defaulted.
function checkControls(fraction: unknown, decoys: unknown): void {
	if (!isFraction(fraction)) {
		throw new RangeError(
			`buildPuzzle: fraction must be a finite number from 0 to 1, got ${describeValue(fraction)}`,
		);
	}
	if (!isCount(decoys)) {
		throw new RangeError(
			`buildPuzzle: decoys must be a whole number, zero or more, got ${describeValue(decoys)}`,
		);
	}
}

function isFraction(value: unknown): boolean {
	return typeof value === 'number' && Number.isFinite(value) && isUnit(value);
}

function isUnit(value: number): boolean {
	return value >= 0 && value <= 1;
}

function isCount(value: unknown): boolean {
	return typeof value === 'number' && Number.isInteger(value) && value >= 0;
}

// A value from outside may have no string form (a record without a prototype),
// and the check must still end in a RangeError, never a TypeError. A string is
// quoted, so '0.5' reads differently from the number 0.5.
function describeValue(value: unknown): string {
	if (typeof value === 'string') {
		return JSON.stringify(value);
	}
	return isPrimitive(value)
		? String(value)
		: Object.prototype.toString.call(value);
}

function isPrimitive(value: unknown): value is Primitive {
	return (
		value === null || (typeof value !== 'object' && typeof value !== 'function')
	);
}

function partOfSeries(series: RandomSeries, offset: number): RandomSeries {
	return (index) => series(PARTS * index + offset);
}

// The ids are given after the shuffle, by place, so an id says where a chip
// lies and never what it is.
function dealBank(
	slots: readonly Candidate[],
	decoys: readonly string[],
	series: RandomSeries,
): readonly Chip[] {
	const texts = slots.map((slot) => slot.text).concat(decoys);
	const chips = shuffle(texts, series).map((text, place) =>
		Object.freeze({ id: `chip-${place}`, text }),
	);
	return Object.freeze(chips);
}

// Shallow only: the tree is the caller's, held by reference and never walked.
function settle(
	tree: SexpSequence,
	slots: readonly Candidate[],
	bank: readonly Chip[],
	candidateCount: number,
): Puzzle {
	return Object.freeze({ tree, slots, bank, candidateCount });
}
