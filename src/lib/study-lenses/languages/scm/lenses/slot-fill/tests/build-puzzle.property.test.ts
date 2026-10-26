import fc from 'fast-check';
import { describe, expect, it } from 'vitest';

import type { Sexp } from '../../../lib/skimming/types.js';
import blankTree from '../blank-tree.js';
import buildPuzzle from '../build-puzzle.js';
import EMPTY_PROGRESS from '../empty-progress.js';
import isSolved from '../is-solved.js';
import placeChip from '../place-chip.js';
import type Placement from '../types/placement.js';
import type Progress from '../types/progress.js';
import type Puzzle from '../types/puzzle.js';

type Replay = {
	readonly placements: readonly Placement[];
	readonly progress: Progress;
};

// Trees nobody typed, drawn from a pool of table keys, repeats, markers and
// arbitrary strings; the series is any pure function of its index.
function trees(): fc.Arbitrary<Sexp[]> {
	const { sequence } = fc.letrec<{
		sexp: Sexp;
		branch: Sexp[];
		sequence: Sexp[];
	}>((tie) => ({
		sexp: fc.oneof(
			{ depthSize: 'small' },
			fc.oneof(
				fc.constantFrom(
					'car',
					'cdr',
					'if',
					'define',
					'x',
					'x',
					'*',
					"'",
					'.',
					'constructor',
					'λ',
					'`',
					',@',
					String.raw`"a\nb"`,
					'▁',
				),
				fc.string({ unit: 'binary', maxLength: 4 }),
			),
			tie('branch'),
		),
		branch: fc.array(tie('sexp'), { maxLength: 5 }),
		sequence: fc.array(tie('sexp'), { maxLength: 5 }),
	}));
	return sequence;
}

// Counted by exact string, so the binary generator's '' and '\u0001' stay two
// texts; a multiset needs no order, and no locale-aware sort could be trusted
// to keep them apart.
function countTexts(texts: readonly string[]): Map<string, number> {
	const counts = new Map<string, number>();
	for (const text of texts) {
		counts.set(text, (counts.get(text) ?? 0) + 1);
	}
	return counts;
}

// The whole board as a learner would play it: each slot in document order
// gets an unused chip of its own text. A slot with no such chip is moved on
// with an id the bank does not hold, so the gap shows as an ignored move.
function replay(puzzle: Puzzle): Replay {
	const placements: Placement[] = [];
	let progress: Progress = EMPTY_PROGRESS;
	for (const slot of puzzle.slots) {
		const used = new Set(Object.values(progress.filled));
		const chip = puzzle.bank.find(
			(piece) => piece.text === slot.text && !used.has(piece.id),
		);
		const placement = placeChip(puzzle, progress, chip?.id ?? '', slot.path);
		placements.push(placement);
		({ progress } = placement);
	}
	return { placements, progress };
}

describe('buildPuzzle — properties', () => {
	it('the same tree, controls and series → an equal puzzle', () => {
		fc.assert(
			fc.property(
				trees(),
				fc.double({ min: 0, max: 1, noNaN: true }),
				fc.nat({ max: 8 }),
				fc.func(fc.double({ min: 0, max: 1, maxExcluded: true, noNaN: true })),
				(tree, fraction, decoys, series) => {
					expect(buildPuzzle(tree, { fraction, decoys }, series)).toEqual(
						buildPuzzle(tree, { fraction, decoys }, series),
					);
				},
			),
		);
	});

	it('changing the decoy count never moves a slot', () => {
		fc.assert(
			fc.property(
				trees(),
				fc.double({ min: 0, max: 1, noNaN: true }),
				fc.nat({ max: 8 }),
				fc.nat({ max: 8 }),
				fc.func(fc.double({ min: 0, max: 1, maxExcluded: true, noNaN: true })),
				(tree, fraction, some, others, series) => {
					expect(
						buildPuzzle(tree, { fraction, decoys: some }, series).slots,
					).toEqual(
						buildPuzzle(tree, { fraction, decoys: others }, series).slots,
					);
				},
			),
		);
	});

	it('raising the fraction only adds slots', () => {
		fc.assert(
			fc.property(
				trees(),
				fc.double({ min: 0, max: 1, noNaN: true }),
				fc.double({ min: 0, max: 1, noNaN: true }),
				fc.func(fc.double({ min: 0, max: 1, maxExcluded: true, noNaN: true })),
				(tree, first, second, series) => {
					const fewer = buildPuzzle(
						tree,
						{ fraction: Math.min(first, second), decoys: 0 },
						series,
					);
					const more = buildPuzzle(
						tree,
						{ fraction: Math.max(first, second), decoys: 0 },
						series,
					);
					const morePaths = new Set(more.slots.map((slot) => slot.path));
					expect(fewer.slots.every((slot) => morePaths.has(slot.path))).toBe(
						true,
					);
				},
			),
		);
	});

	it('the chip texts some slot wants are the slots’ texts, as a multiset', () => {
		fc.assert(
			fc.property(
				trees(),
				fc.double({ min: 0, max: 1, noNaN: true }),
				fc.nat({ max: 8 }),
				fc.func(fc.double({ min: 0, max: 1, maxExcluded: true, noNaN: true })),
				(tree, fraction, decoys, series) => {
					const puzzle = buildPuzzle(tree, { fraction, decoys }, series);
					const slotTexts = puzzle.slots.map((slot) => slot.text);
					const wanted = new Set<string>(slotTexts);
					const wantedChipTexts = puzzle.bank
						.map((chip) => chip.text)
						.filter((text) => wanted.has(text));
					expect(countTexts(wantedChipTexts)).toEqual(countTexts(slotTexts));
				},
			),
		);
	});

	it('the bank holds one chip for each slot’s text, as many as there are slots', () => {
		fc.assert(
			fc.property(
				trees(),
				fc.double({ min: 0, max: 1, noNaN: true }),
				fc.nat({ max: 8 }),
				fc.func(fc.double({ min: 0, max: 1, maxExcluded: true, noNaN: true })),
				(tree, fraction, decoys, series) => {
					const puzzle = buildPuzzle(tree, { fraction, decoys }, series);
					const wanted = new Set<string>(puzzle.slots.map((slot) => slot.text));
					const chipTexts = puzzle.bank.map((chip) => chip.text);
					const extra = chipTexts.filter((text) => !wanted.has(text));
					expect(chipTexts.length - extra.length).toBe(puzzle.slots.length);
				},
			),
		);
	});

	it('every chip no slot wants is unlike every other', () => {
		fc.assert(
			fc.property(
				trees(),
				fc.double({ min: 0, max: 1, noNaN: true }),
				fc.nat({ max: 8 }),
				fc.func(fc.double({ min: 0, max: 1, maxExcluded: true, noNaN: true })),
				(tree, fraction, decoys, series) => {
					const puzzle = buildPuzzle(tree, { fraction, decoys }, series);
					const wanted = new Set<string>(puzzle.slots.map((slot) => slot.text));
					const chipTexts = puzzle.bank.map((chip) => chip.text);
					const extra = chipTexts.filter((text) => !wanted.has(text));
					expect(new Set(extra).size).toBe(extra.length);
				},
			),
		);
	});

	it('every chip’s id is its place in the bank', () => {
		fc.assert(
			fc.property(
				trees(),
				fc.double({ min: 0, max: 1, noNaN: true }),
				fc.nat({ max: 8 }),
				fc.func(fc.double({ min: 0, max: 1, maxExcluded: true, noNaN: true })),
				(tree, fraction, decoys, series) => {
					const { bank } = buildPuzzle(tree, { fraction, decoys }, series);
					expect(bank.map((chip) => chip.id)).toEqual(
						bank.map((_chip, index) => `chip-${index}`),
					);
				},
			),
		);
	});

	it('replaying every slot in document order with an unused chip of its own text places every one', () => {
		fc.assert(
			fc.property(
				trees(),
				fc.double({ min: 0, max: 1, noNaN: true }),
				fc.nat({ max: 8 }),
				fc.func(fc.double({ min: 0, max: 1, maxExcluded: true, noNaN: true })),
				(tree, fraction, decoys, series) => {
					const { placements } = replay(
						buildPuzzle(tree, { fraction, decoys }, series),
					);
					expect(placements.map((placement) => placement.outcome)).toEqual(
						placements.map(() => 'placed'),
					);
				},
			),
		);
	});

	it('the same replay ends solved exactly when the puzzle has a slot', () => {
		fc.assert(
			fc.property(
				trees(),
				fc.double({ min: 0, max: 1, noNaN: true }),
				fc.nat({ max: 8 }),
				fc.func(fc.double({ min: 0, max: 1, maxExcluded: true, noNaN: true })),
				(tree, fraction, decoys, series) => {
					const puzzle = buildPuzzle(tree, { fraction, decoys }, series);
					expect(isSolved(puzzle, replay(puzzle).progress)).toBe(
						puzzle.slots.length > 0,
					);
				},
			),
		);
	});

	it('the same replay leaves a blanked tree that is the puzzle’s own tree', () => {
		fc.assert(
			fc.property(
				trees(),
				fc.double({ min: 0, max: 1, noNaN: true }),
				fc.nat({ max: 8 }),
				fc.func(fc.double({ min: 0, max: 1, maxExcluded: true, noNaN: true })),
				(tree, fraction, decoys, series) => {
					const puzzle = buildPuzzle(tree, { fraction, decoys }, series);
					expect(blankTree(puzzle, replay(puzzle).progress)).toBe(tree);
				},
			),
		);
	});
});
