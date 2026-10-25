import { describe, expect, it } from 'vitest';

import EMPTY_PROGRESS from '../empty-progress.js';
import isSolved from '../is-solved.js';
import type Puzzle from '../types/puzzle.js';

describe('isSolved', () => {
	describe('a puzzle with no slot is never solved', () => {
		it('an empty tree, the empty progress → not solved', () => {
			const puzzle: Puzzle = {
				tree: [],
				slots: [],
				bank: [],
				candidateCount: 0,
			};
			expect(isSolved(puzzle, EMPTY_PROGRESS)).toBe(false);
		});

		it('leaves but a fraction of zero, the empty progress → not solved', () => {
			const puzzle: Puzzle = {
				tree: ['1', '2', '3'],
				slots: [],
				bank: [],
				candidateCount: 3,
			};
			expect(isSolved(puzzle, EMPTY_PROGRESS)).toBe(false);
		});
	});

	describe('one slot', () => {
		it('open → not solved', () => {
			const puzzle: Puzzle = {
				tree: ['1', '2', '3'],
				slots: [{ path: '$.1', text: '2' }],
				bank: [{ id: 'chip-0', text: '2' }],
				candidateCount: 3,
			};
			expect(isSolved(puzzle, EMPTY_PROGRESS)).toBe(false);
		});

		it('filled → solved', () => {
			const puzzle: Puzzle = {
				tree: ['1', '2', '3'],
				slots: [{ path: '$.1', text: '2' }],
				bank: [{ id: 'chip-0', text: '2' }],
				candidateCount: 3,
			};
			expect(
				isSolved(puzzle, { filled: { '$.1': 'chip-0' }, refused: 4 }),
			).toBe(true);
		});
	});

	describe('an entry for a path that is no slot', () => {
		it('one slot at $.1, only $.9 filled → not solved', () => {
			const puzzle: Puzzle = {
				tree: ['1', '2', '3'],
				slots: [{ path: '$.1', text: '2' }],
				bank: [{ id: 'chip-0', text: '2' }],
				candidateCount: 3,
			};
			expect(
				isSolved(puzzle, { filled: { '$.9': 'chip-0' }, refused: 0 }),
			).toBe(false);
		});
	});

	describe('a slot path that names an inherited member', () => {
		it('a slot at constructor, a plain empty filled record → not solved', () => {
			const puzzle: Puzzle = {
				tree: ['1'],
				slots: [{ path: 'constructor', text: '1' }],
				bank: [{ id: 'chip-0', text: '1' }],
				candidateCount: 1,
			};
			expect(isSolved(puzzle, { filled: {}, refused: 0 })).toBe(false);
		});
	});

	describe('a decoy left in the bank', () => {
		it('both slots of (* x x) filled, a * decoy unused → solved', () => {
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
				isSolved(puzzle, {
					filled: { '$.0.1': 'chip-2', '$.0.2': 'chip-0' },
					refused: 1,
				}),
			).toBe(true);
		});
	});

	describe('many slots', () => {
		it('one of two filled → not solved', () => {
			const puzzle: Puzzle = {
				tree: [['*', 'x', 'x']],
				slots: [
					{ path: '$.0.1', text: 'x' },
					{ path: '$.0.2', text: 'x' },
				],
				bank: [
					{ id: 'chip-0', text: 'x' },
					{ id: 'chip-1', text: 'x' },
				],
				candidateCount: 3,
			};
			expect(
				isSolved(puzzle, { filled: { '$.0.2': 'chip-0' }, refused: 0 }),
			).toBe(false);
		});

		it('both filled → solved', () => {
			const puzzle: Puzzle = {
				tree: [['*', 'x', 'x']],
				slots: [
					{ path: '$.0.1', text: 'x' },
					{ path: '$.0.2', text: 'x' },
				],
				bank: [
					{ id: 'chip-0', text: 'x' },
					{ id: 'chip-1', text: 'x' },
				],
				candidateCount: 3,
			};
			expect(
				isSolved(puzzle, {
					filled: { '$.0.1': 'chip-1', '$.0.2': 'chip-0' },
					refused: 0,
				}),
			).toBe(true);
		});

		it('both open, the empty progress → not solved', () => {
			const puzzle: Puzzle = {
				tree: [['*', 'x', 'x']],
				slots: [
					{ path: '$.0.1', text: 'x' },
					{ path: '$.0.2', text: 'x' },
				],
				bank: [
					{ id: 'chip-0', text: 'x' },
					{ id: 'chip-1', text: 'x' },
				],
				candidateCount: 3,
			};
			expect(isSolved(puzzle, EMPTY_PROGRESS)).toBe(false);
		});
	});
});
