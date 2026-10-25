import type { SexpSequence } from '../../lib/skimming/types.js';

import type Controls from './types/controls.js';
import type Puzzle from './types/puzzle.js';
import type RandomSeries from './types/random-series.js';

/**
 * Build a puzzle from a skimmed tree, the two controls and a random series.
 *
 * @remarks
 * The controls are checked first, before any draw: a `RangeError` whose
 * message names the field — `fraction` or `decoys` — and then its value, when
 * the fraction is not a finite number in `[0, 1]` (`NaN`, `Infinity`, `-0.1`,
 * `1.1`, `'0.5'`), or the decoy count is not a whole number, zero or more
 * (`-1`, `2.5`, `NaN`, `Infinity`); any whole number is accepted, however
 * large (`Number.isInteger`). A series that answers outside `[0, 1)` is not a
 * control: it is read as `shuffle` reads it, and never throws.
 * The fraction is checked before the count. Nothing is clamped or defaulted.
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
	_tree: SexpSequence,
	_controls: Controls,
	_series: RandomSeries,
): Puzzle {
	throw new Error('buildPuzzle: not implemented');
}
