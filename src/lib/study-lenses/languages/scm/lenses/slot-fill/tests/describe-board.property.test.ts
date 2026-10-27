import fc from 'fast-check';
import { describe, expect, it } from 'vitest';

import seededRandom from '../../../../../lib/utils/seeded-random.js';
import hasMachineVocabulary from '../../../../../orchestrate/has-machine-vocabulary.js';
import skim from '../../../lib/skimming/skim.js';
import buildPuzzle from '../build-puzzle.js';
import describeBoard from '../describe-board.js';
import EMPTY_PROGRESS from '../empty-progress.js';
import placeChip from '../place-chip.js';

const MODULE_WORDS =
	/\b(?:slot|slots|chip|chips|decoy|decoys|candidate|candidates|puzzle|progress|placement)\b/i;

const boards = () =>
	fc
		.record({
			source: fc.constantFrom(
				'(define (square x) (* x x))',
				'(define (fact n) (if (= n 0) 1 (* n (fact (- n 1)))))',
				"(display '(1 2 (3 4)))",
				'1 2 3',
				'(((',
				'(a (b',
			),
			fraction: fc.double({ min: 0, max: 1, noNaN: true }),
			decoys: fc.nat({ max: 8 }),
			seed: fc.integer(),
			moves: fc.array(fc.tuple(fc.nat({ max: 12 }), fc.nat({ max: 12 })), {
				maxLength: 12,
			}),
		})
		.map(({ source, fraction, decoys, seed, moves }) => {
			const result = skim(source);
			const puzzle = buildPuzzle(result.tree, { fraction, decoys }, (index) =>
				seededRandom(seed, index),
			);
			const end = play(puzzle, moves);
			return {
				puzzle,
				...end,
				context: { complete: result.ok, decoysAsked: decoys },
			};
		});

type Played = {
	readonly progress: Parameters<typeof describeBoard>[1];
	readonly last: Parameters<typeof describeBoard>[2];
};

function play(
	puzzle: Parameters<typeof describeBoard>[0],
	moves: ReadonlyArray<readonly [number, number]>,
): Played {
	let state: Played = { progress: EMPTY_PROGRESS, last: undefined };
	for (const [chip, slot] of moves) {
		const chosen = puzzle.bank[chip % Math.max(1, puzzle.bank.length)];
		const target = puzzle.slots[slot % Math.max(1, puzzle.slots.length)];
		if (chosen !== undefined && target !== undefined) {
			const placement = placeChip(
				puzzle,
				state.progress,
				chosen.id,
				target.path,
			);
			state = {
				progress: placement.progress,
				last: { placement, chip: chosen },
			};
		}
	}
	return state;
}

const wordsOf = (copy: ReturnType<typeof describeBoard>) => [
	copy.task,
	copy.status,
	copy.lifted,
	copy.feedback ?? '',
	...copy.notes,
];

describe.skip('describeBoard — properties', () => {
	it('never uses the package’s machine vocabulary', () => {
		fc.assert(
			fc.property(boards(), ({ puzzle, progress, last, context }) => {
				expect(
					wordsOf(describeBoard(puzzle, progress, last, context)).some((text) =>
						hasMachineVocabulary(text),
					),
				).toBe(false);
			}),
		);
	});

	it('never uses this module’s own vocabulary', () => {
		fc.assert(
			fc.property(boards(), ({ puzzle, progress, last, context }) => {
				expect(
					wordsOf(describeBoard(puzzle, progress, last, context)).some((text) =>
						MODULE_WORDS.test(text),
					),
				).toBe(false);
			}),
		);
	});

	it('counts the slots and the refusals in the status', () => {
		fc.assert(
			fc.property(boards(), ({ puzzle, progress, last, context }) => {
				expect(describeBoard(puzzle, progress, last, context).status).toBe(
					`${puzzle.slots.filter((slot) => Object.hasOwn(progress.filled, slot.path)).length} of ${puzzle.slots.length} placed · ${progress.refused} refused`,
				);
			}),
		);
	});

	it('names no leftover piece before the board is solved', () => {
		fc.assert(
			fc.property(
				boards().filter(
					({ puzzle, progress }) =>
						!puzzle.slots.every((slot) =>
							Object.hasOwn(progress.filled, slot.path),
						) || puzzle.slots.length === 0,
				),
				({ puzzle, progress, last, context }) => {
					expect(
						describeBoard(puzzle, progress, last, context).leftover,
					).toEqual([]);
				},
			),
		);
	});

	it('names as many leftover pieces as the bank holds beyond the slots, once solved', () => {
		fc.assert(
			fc.property(
				boards().filter(
					({ puzzle, progress }) =>
						puzzle.slots.length > 0 &&
						puzzle.slots.every((slot) =>
							Object.hasOwn(progress.filled, slot.path),
						),
				),
				({ puzzle, progress, last, context }) => {
					expect(
						describeBoard(puzzle, progress, last, context).leftover,
					).toHaveLength(puzzle.bank.length - puzzle.slots.length);
				},
			),
		);
	});
});
