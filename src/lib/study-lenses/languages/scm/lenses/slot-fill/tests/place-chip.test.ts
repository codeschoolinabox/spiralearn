import { describe, expect, it } from 'vitest';

import EMPTY_PROGRESS from '../empty-progress.js';
import placeChip from '../place-chip.js';
import type Puzzle from '../types/puzzle.js';

// Each puzzle is `(* x x)` with both `x`s lifted and one decoy, `*`, in the
// bank: the smallest board where matching by text, a refusal and every reason
// to ignore a move can all happen. It is written out in each test because no
// test shares a fixture. The progress records here are plain objects, which
// the core never makes (its own have no prototype): the inherited names reach
// the function through the path and id rows instead.
describe('placeChip', () => {
	describe('a board with no slot', () => {
		it('any move → ignored, not-a-slot', () => {
			const puzzle: Puzzle = {
				tree: [],
				slots: [],
				bank: [],
				candidateCount: 0,
			};
			expect(placeChip(puzzle, EMPTY_PROGRESS, 'chip-0', '$.0')).toEqual({
				outcome: 'ignored',
				reason: 'not-a-slot',
				progress: { filled: {}, refused: 0 },
			});
		});
	});

	describe('placed or refused, by text', () => {
		it.each([
			['an x chip into the first x slot', 'placed', {}, 'chip-0', '$.0.1'],
			['the other x chip into the same slot', 'placed', {}, 'chip-2', '$.0.1'],
			['an x chip into the second x slot', 'placed', {}, 'chip-0', '$.0.2'],
			[
				'the second x chip into the slot still open',
				'placed',
				{ '$.0.1': 'chip-0' },
				'chip-2',
				'$.0.2',
			],
			['the * chip into an x slot', 'refused', {}, 'chip-1', '$.0.1'],
		])('%s → %s', (_label, outcome, filled, chipId, slotPath) => {
			const puzzle: Puzzle = {
				tree: [['*', 'x', 'x']],
				slots: [
					{ path: '$.0.1', text: 'x' },
					{ path: '$.0.2', text: 'x' },
				],
				bank: [
					{ id: 'chip-0', text: 'x' },
					{ id: 'chip-1', text: '*' },
					{ id: 'chip-2', text: 'x' },
				],
				candidateCount: 3,
			};
			expect(
				placeChip(puzzle, { filled, refused: 0 }, chipId, slotPath).outcome,
			).toBe(outcome);
		});
	});

	describe('ignored, with its reason, the counts kept', () => {
		it.each([
			['a leaf no slot holds', 'not-a-slot', {}, 'chip-0', '$.0.0'],
			['constructor as the path', 'not-a-slot', {}, 'chip-0', 'constructor'],
			['__proto__ as the path', 'not-a-slot', {}, 'chip-0', '__proto__'],
			['toString as the path', 'not-a-slot', {}, 'chip-0', 'toString'],
			['an empty path', 'not-a-slot', {}, 'chip-0', ''],
			[
				'a path that is only the start of a slot’s',
				'not-a-slot',
				{},
				'chip-0',
				'$.0',
			],
			['a path that runs past a slot’s', 'not-a-slot', {}, 'chip-0', '$.0.1.0'],
			['an unknown chip id', 'not-a-chip', {}, 'chip-9', '$.0.1'],
			['constructor as the id', 'not-a-chip', {}, 'constructor', '$.0.1'],
			['__proto__ as the id', 'not-a-chip', {}, '__proto__', '$.0.1'],
			['toString as the id', 'not-a-chip', {}, 'toString', '$.0.1'],
			[
				'an id that is only the start of a chip’s',
				'not-a-chip',
				{},
				'chip-',
				'$.0.1',
			],
			[
				'an id that reads as a chip’s number',
				'not-a-chip',
				{},
				'chip-00',
				'$.0.1',
			],
			['an id that runs past a chip’s', 'not-a-chip', {}, 'chip-0.0', '$.0.1'],
			[
				'a slot already filled',
				'slot-filled',
				{ '$.0.1': 'chip-0' },
				'chip-2',
				'$.0.1',
			],
			[
				'a chip already used',
				'chip-used',
				{ '$.0.1': 'chip-0' },
				'chip-0',
				'$.0.2',
			],
			[
				'no slot and no chip → the slot is checked first',
				'not-a-slot',
				{},
				'chip-9',
				'$.0.0',
			],
			[
				'no chip and a filled slot → the chip is checked before the filling',
				'not-a-chip',
				{ '$.0.1': 'chip-0' },
				'chip-9',
				'$.0.1',
			],
			[
				'a filled slot and a used chip → the filled slot is checked first',
				'slot-filled',
				{ '$.0.1': 'chip-0' },
				'chip-0',
				'$.0.1',
			],
			[
				'a filled slot and a chip whose text differs → ignored, not refused',
				'slot-filled',
				{ '$.0.1': 'chip-0' },
				'chip-1',
				'$.0.1',
			],
		])('%s → ignored, %s', (_label, reason, filled, chipId, slotPath) => {
			const puzzle: Puzzle = {
				tree: [['*', 'x', 'x']],
				slots: [
					{ path: '$.0.1', text: 'x' },
					{ path: '$.0.2', text: 'x' },
				],
				bank: [
					{ id: 'chip-0', text: 'x' },
					{ id: 'chip-1', text: '*' },
					{ id: 'chip-2', text: 'x' },
				],
				candidateCount: 3,
			};
			expect(
				placeChip(puzzle, { filled, refused: 2 }, chipId, slotPath),
			).toEqual({
				outcome: 'ignored',
				reason,
				progress: { filled, refused: 2 },
			});
		});
	});

	describe('the progress after a move', () => {
		it('refused → the refused count grows by one', () => {
			const puzzle: Puzzle = {
				tree: [['*', 'x', 'x']],
				slots: [
					{ path: '$.0.1', text: 'x' },
					{ path: '$.0.2', text: 'x' },
				],
				bank: [
					{ id: 'chip-0', text: 'x' },
					{ id: 'chip-1', text: '*' },
					{ id: 'chip-2', text: 'x' },
				],
				candidateCount: 3,
			};
			expect(
				placeChip(puzzle, { filled: {}, refused: 2 }, 'chip-1', '$.0.1')
					.progress.refused,
			).toBe(3);
		});

		it.each([
			['refused', 'chip-1', '$.0.1'],
			['ignored', 'chip-9', '$.0.1'],
		])(
			'%s → the same filled record, not a copy',
			(_label, chipId, slotPath) => {
				const puzzle: Puzzle = {
					tree: [['*', 'x', 'x']],
					slots: [
						{ path: '$.0.1', text: 'x' },
						{ path: '$.0.2', text: 'x' },
					],
					bank: [
						{ id: 'chip-0', text: 'x' },
						{ id: 'chip-1', text: '*' },
						{ id: 'chip-2', text: 'x' },
					],
					candidateCount: 3,
				};
				const filled = { '$.0.2': 'chip-2' };
				expect(
					placeChip(puzzle, { filled, refused: 0 }, chipId, slotPath).progress
						.filled,
				).toBe(filled);
			},
		);

		it('placed → the refused count is kept', () => {
			const puzzle: Puzzle = {
				tree: [['*', 'x', 'x']],
				slots: [
					{ path: '$.0.1', text: 'x' },
					{ path: '$.0.2', text: 'x' },
				],
				bank: [
					{ id: 'chip-0', text: 'x' },
					{ id: 'chip-1', text: '*' },
					{ id: 'chip-2', text: 'x' },
				],
				candidateCount: 3,
			};
			expect(
				placeChip(puzzle, { filled: {}, refused: 2 }, 'chip-0', '$.0.1')
					.progress.refused,
			).toBe(2);
		});

		it('placed → filled holds every earlier entry and the new one', () => {
			const puzzle: Puzzle = {
				tree: [['*', 'x', 'x']],
				slots: [
					{ path: '$.0.1', text: 'x' },
					{ path: '$.0.2', text: 'x' },
				],
				bank: [
					{ id: 'chip-0', text: 'x' },
					{ id: 'chip-1', text: '*' },
					{ id: 'chip-2', text: 'x' },
				],
				candidateCount: 3,
			};
			expect({
				...placeChip(
					puzzle,
					{ filled: { '$.0.1': 'chip-0' }, refused: 0 },
					'chip-2',
					'$.0.2',
				).progress.filled,
			}).toEqual({ '$.0.1': 'chip-0', '$.0.2': 'chip-2' });
		});

		it('placed → filled has no prototype', () => {
			const puzzle: Puzzle = {
				tree: [['*', 'x', 'x']],
				slots: [
					{ path: '$.0.1', text: 'x' },
					{ path: '$.0.2', text: 'x' },
				],
				bank: [
					{ id: 'chip-0', text: 'x' },
					{ id: 'chip-1', text: '*' },
					{ id: 'chip-2', text: 'x' },
				],
				candidateCount: 3,
			};
			expect(
				Object.getPrototypeOf(
					placeChip(puzzle, EMPTY_PROGRESS, 'chip-0', '$.0.1').progress.filled,
				),
			).toBeNull();
		});

		it('placed → filled is frozen', () => {
			const puzzle: Puzzle = {
				tree: [['*', 'x', 'x']],
				slots: [
					{ path: '$.0.1', text: 'x' },
					{ path: '$.0.2', text: 'x' },
				],
				bank: [
					{ id: 'chip-0', text: 'x' },
					{ id: 'chip-1', text: '*' },
					{ id: 'chip-2', text: 'x' },
				],
				candidateCount: 3,
			};
			expect(
				Object.isFrozen(
					placeChip(puzzle, EMPTY_PROGRESS, 'chip-0', '$.0.1').progress.filled,
				),
			).toBe(true);
		});

		it.each([
			['placed', 'chip-0', '$.0.1'],
			['refused', 'chip-1', '$.0.1'],
			['ignored', 'chip-9', '$.0.1'],
		])('%s → a new progress, not the one given', (_label, chipId, slotPath) => {
			const puzzle: Puzzle = {
				tree: [['*', 'x', 'x']],
				slots: [
					{ path: '$.0.1', text: 'x' },
					{ path: '$.0.2', text: 'x' },
				],
				bank: [
					{ id: 'chip-0', text: 'x' },
					{ id: 'chip-1', text: '*' },
					{ id: 'chip-2', text: 'x' },
				],
				candidateCount: 3,
			};
			const progress = { filled: {}, refused: 0 };
			expect(placeChip(puzzle, progress, chipId, slotPath).progress).not.toBe(
				progress,
			);
		});

		it.each([
			['placed', 'chip-0', '$.0.1'],
			['refused', 'chip-1', '$.0.1'],
			['ignored', 'chip-9', '$.0.1'],
		])('%s → the new progress is frozen', (_label, chipId, slotPath) => {
			const puzzle: Puzzle = {
				tree: [['*', 'x', 'x']],
				slots: [
					{ path: '$.0.1', text: 'x' },
					{ path: '$.0.2', text: 'x' },
				],
				bank: [
					{ id: 'chip-0', text: 'x' },
					{ id: 'chip-1', text: '*' },
					{ id: 'chip-2', text: 'x' },
				],
				candidateCount: 3,
			};
			expect(
				Object.isFrozen(
					placeChip(puzzle, { filled: {}, refused: 0 }, chipId, slotPath)
						.progress,
				),
			).toBe(true);
		});

		it.each([
			['placed', 'chip-0', '$.0.1'],
			['refused', 'chip-1', '$.0.1'],
			['ignored', 'chip-9', '$.0.1'],
		])('%s → the placement is frozen', (_label, chipId, slotPath) => {
			const puzzle: Puzzle = {
				tree: [['*', 'x', 'x']],
				slots: [
					{ path: '$.0.1', text: 'x' },
					{ path: '$.0.2', text: 'x' },
				],
				bank: [
					{ id: 'chip-0', text: 'x' },
					{ id: 'chip-1', text: '*' },
					{ id: 'chip-2', text: 'x' },
				],
				candidateCount: 3,
			};
			expect(
				Object.isFrozen(
					placeChip(puzzle, { filled: {}, refused: 0 }, chipId, slotPath),
				),
			).toBe(true);
		});
	});

	describe('more of the board', () => {
		it('texts match code unit for code unit: a composed é chip into a decomposed é slot → refused', () => {
			const puzzle: Puzzle = {
				tree: [['display', 'e\u0301']],
				slots: [{ path: '$.0.1', text: 'e\u0301' }],
				bank: [{ id: 'chip-0', text: '\u00E9' }],
				candidateCount: 2,
			};
			expect(
				placeChip(puzzle, { filled: {}, refused: 0 }, 'chip-0', '$.0.1')
					.outcome,
			).toBe('refused');
		});

		it('texts match exactly: an X chip into an x slot → refused', () => {
			const puzzle: Puzzle = {
				tree: [['*', 'x']],
				slots: [{ path: '$.0.1', text: 'x' }],
				bank: [
					{ id: 'chip-0', text: 'X' },
					{ id: 'chip-1', text: 'x' },
				],
				candidateCount: 2,
			};
			expect(
				placeChip(puzzle, { filled: {}, refused: 0 }, 'chip-0', '$.0.1')
					.outcome,
			).toBe('refused');
		});

		it.each([
			['the first of two entries', 'chip-0'],
			['the second of two entries', 'chip-1'],
		])('a chip used by %s → ignored, chip-used', (_label, chipId) => {
			const puzzle: Puzzle = {
				tree: [['+', 'x', 'x', 'x']],
				slots: [
					{ path: '$.0.1', text: 'x' },
					{ path: '$.0.2', text: 'x' },
					{ path: '$.0.3', text: 'x' },
				],
				bank: [
					{ id: 'chip-0', text: 'x' },
					{ id: 'chip-1', text: 'x' },
					{ id: 'chip-2', text: 'x' },
				],
				candidateCount: 4,
			};
			const progress = {
				filled: { '$.0.1': 'chip-0', '$.0.2': 'chip-1' },
				refused: 0,
			};
			expect(placeChip(puzzle, progress, chipId, '$.0.3')).toEqual({
				outcome: 'ignored',
				reason: 'chip-used',
				progress,
			});
		});
	});

	describe('a used chip is ignored before any text is compared', () => {
		it('a used x chip into the open y slot → ignored, chip-used, not refused', () => {
			const puzzle: Puzzle = {
				tree: [['f', 'x', 'y']],
				slots: [
					{ path: '$.0.1', text: 'x' },
					{ path: '$.0.2', text: 'y' },
				],
				bank: [
					{ id: 'chip-0', text: 'x' },
					{ id: 'chip-1', text: 'y' },
				],
				candidateCount: 3,
			};
			const progress = { filled: { '$.0.1': 'chip-0' }, refused: 0 };
			expect(placeChip(puzzle, progress, 'chip-0', '$.0.2')).toEqual({
				outcome: 'ignored',
				reason: 'chip-used',
				progress,
			});
		});
	});

	describe('nothing given is changed', () => {
		it('placed → the progress given keeps only its own entries', () => {
			const puzzle: Puzzle = {
				tree: [['*', 'x', 'x']],
				slots: [
					{ path: '$.0.1', text: 'x' },
					{ path: '$.0.2', text: 'x' },
				],
				bank: [
					{ id: 'chip-0', text: 'x' },
					{ id: 'chip-1', text: '*' },
					{ id: 'chip-2', text: 'x' },
				],
				candidateCount: 3,
			};
			const progress = { filled: { '$.0.1': 'chip-0' }, refused: 0 };
			placeChip(puzzle, progress, 'chip-2', '$.0.2');
			expect(progress).toEqual({ filled: { '$.0.1': 'chip-0' }, refused: 0 });
		});

		it('placed from the empty progress → the empty progress stays empty', () => {
			const puzzle: Puzzle = {
				tree: [['*', 'x', 'x']],
				slots: [
					{ path: '$.0.1', text: 'x' },
					{ path: '$.0.2', text: 'x' },
				],
				bank: [
					{ id: 'chip-0', text: 'x' },
					{ id: 'chip-1', text: '*' },
					{ id: 'chip-2', text: 'x' },
				],
				candidateCount: 3,
			};
			placeChip(puzzle, EMPTY_PROGRESS, 'chip-0', '$.0.1');
			expect(Object.keys(EMPTY_PROGRESS.filled)).toEqual([]);
		});

		it('a move → the puzzle is unchanged', () => {
			const puzzle: Puzzle = {
				tree: [['*', 'x', 'x']],
				slots: [
					{ path: '$.0.1', text: 'x' },
					{ path: '$.0.2', text: 'x' },
				],
				bank: [
					{ id: 'chip-0', text: 'x' },
					{ id: 'chip-1', text: '*' },
					{ id: 'chip-2', text: 'x' },
				],
				candidateCount: 3,
			};
			placeChip(puzzle, EMPTY_PROGRESS, 'chip-0', '$.0.1');
			expect(puzzle).toEqual({
				tree: [['*', 'x', 'x']],
				slots: [
					{ path: '$.0.1', text: 'x' },
					{ path: '$.0.2', text: 'x' },
				],
				bank: [
					{ id: 'chip-0', text: 'x' },
					{ id: 'chip-1', text: '*' },
					{ id: 'chip-2', text: 'x' },
				],
				candidateCount: 3,
			});
		});
	});
});
