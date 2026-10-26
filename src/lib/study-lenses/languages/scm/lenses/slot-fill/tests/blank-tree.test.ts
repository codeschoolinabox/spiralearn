import { describe, expect, it } from 'vitest';

import sexpAt from '../../../lib/shapes/sexp-at.js';
import type { SexpSequence } from '../../../lib/skimming/types.js';
import blankTree from '../blank-tree.js';
import BLANK from '../blank.js';
import EMPTY_PROGRESS from '../empty-progress.js';
import type Puzzle from '../types/puzzle.js';

describe('blankTree', () => {
	describe('no open slot → the tree itself', () => {
		it('nothing lifted', () => {
			const puzzle: Puzzle = {
				tree: [['define', ['square', 'x'], ['*', 'x', 'x']]],
				slots: [],
				bank: [],
				candidateCount: 6,
			};
			expect(blankTree(puzzle, EMPTY_PROGRESS)).toBe(puzzle.tree);
		});

		it('every slot filled', () => {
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
				blankTree(puzzle, {
					filled: { '$.0.1': 'chip-1', '$.0.2': 'chip-0' },
					refused: 0,
				}),
			).toBe(puzzle.tree);
		});
	});

	describe('open slots read as the blank', () => {
		it('one open top-level leaf: 1 2 3 with 2 lifted → 1 ▁ 3', () => {
			const puzzle: Puzzle = {
				tree: ['1', '2', '3'],
				slots: [{ path: '$.1', text: '2' }],
				bank: [{ id: 'chip-0', text: '2' }],
				candidateCount: 3,
			};
			expect(blankTree(puzzle, EMPTY_PROGRESS)).toEqual(['1', BLANK, '3']);
		});

		it('one open nested leaf: square lifted from (define (square x) (* x x))', () => {
			const puzzle: Puzzle = {
				tree: [['define', ['square', 'x'], ['*', 'x', 'x']]],
				slots: [{ path: '$.0.1.0', text: 'square' }],
				bank: [{ id: 'chip-0', text: 'square' }],
				candidateCount: 6,
			};
			expect(blankTree(puzzle, EMPTY_PROGRESS)).toEqual([
				['define', [BLANK, 'x'], ['*', 'x', 'x']],
			]);
		});

		it('both x of (* x x) open → the same blank twice', () => {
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
			expect(blankTree(puzzle, EMPTY_PROGRESS)).toEqual([['*', BLANK, BLANK]]);
		});

		it('a filled slot shows its text, an open one the blank', () => {
			const puzzle: Puzzle = {
				tree: [['define', ['square', 'x'], ['*', 'x', 'x']]],
				slots: [
					{ path: '$.0.1.0', text: 'square' },
					{ path: '$.0.2.0', text: '*' },
				],
				bank: [
					{ id: 'chip-0', text: '*' },
					{ id: 'chip-1', text: 'square' },
				],
				candidateCount: 6,
			};
			expect(
				blankTree(puzzle, { filled: { '$.0.2.0': 'chip-0' }, refused: 0 }),
			).toEqual([['define', [BLANK, 'x'], ['*', 'x', 'x']]]);
		});

		it('one x of (* x x) lifted → only that x is blank, not every x', () => {
			const puzzle: Puzzle = {
				tree: [['*', 'x', 'x']],
				slots: [{ path: '$.0.1', text: 'x' }],
				bank: [{ id: 'chip-0', text: 'x' }],
				candidateCount: 3,
			};
			expect(blankTree(puzzle, EMPTY_PROGRESS)).toEqual([['*', BLANK, 'x']]);
		});

		it('a long text hides behind the same blank as a short one', () => {
			const puzzle: Puzzle = {
				tree: [['sum-of-squares', 'x']],
				slots: [{ path: '$.0.0', text: 'sum-of-squares' }],
				bank: [{ id: 'chip-0', text: 'sum-of-squares' }],
				candidateCount: 2,
			};
			expect(blankTree(puzzle, EMPTY_PROGRESS)).toEqual([[BLANK, 'x']]);
		});

		it("a lifted quote: (display '(1 2 (3 4))) → the quoted branch headed by the blank", () => {
			const puzzle: Puzzle = {
				tree: [['display', ["'", ['1', '2', ['3', '4']]]]],
				slots: [{ path: '$.0.1.0', text: "'" }],
				bank: [{ id: 'chip-0', text: "'" }],
				candidateCount: 6,
			};
			expect(blankTree(puzzle, EMPTY_PROGRESS)).toEqual([
				['display', [BLANK, ['1', '2', ['3', '4']]]],
			]);
		});

		it('the eleventh member of a branch: $.0.10 open → only k is blank', () => {
			const puzzle: Puzzle = {
				tree: [['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i', 'j', 'k']],
				slots: [{ path: '$.0.10', text: 'k' }],
				bank: [{ id: 'chip-0', text: 'k' }],
				candidateCount: 11,
			};
			expect(blankTree(puzzle, EMPTY_PROGRESS)).toEqual([
				['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i', 'j', BLANK],
			]);
		});

		it('a leaf 20 000 branches deep, open → the blank at its path', () => {
			const tree = JSON.parse(
				`${'['.repeat(20_000)}"x"${']'.repeat(20_000)}`,
			) as SexpSequence;
			const path = `$${'.0'.repeat(20_000)}`;
			const puzzle: Puzzle = {
				tree,
				slots: [{ path, text: 'x' }],
				bank: [{ id: 'chip-0', text: 'x' }],
				candidateCount: 1,
			};
			expect(sexpAt(blankTree(puzzle, EMPTY_PROGRESS), path)).toBe(BLANK);
		});
	});

	describe('the blank is one visible character', () => {
		it('one character: the blank holds a single code point', () => {
			expect(Array.from(BLANK)).toHaveLength(1);
		});

		it('visible: the blank is not empty once trimmed', () => {
			expect(BLANK.trim()).not.toBe('');
		});
	});

	describe('only what leads to an open slot is rebuilt', () => {
		it('an untouched sibling branch is the tree’s own', () => {
			const puzzle: Puzzle = {
				tree: [['define', ['square', 'x'], ['*', 'x', 'x']]],
				slots: [{ path: '$.0.1.0', text: 'square' }],
				bank: [{ id: 'chip-0', text: 'square' }],
				candidateCount: 6,
			};
			expect(sexpAt(blankTree(puzzle, EMPTY_PROGRESS), '$.0.2')).toBe(
				sexpAt(puzzle.tree, '$.0.2'),
			);
		});

		it('an untouched top-level form is the tree’s own', () => {
			const puzzle: Puzzle = {
				tree: [['a'], ['b', ['c']]],
				slots: [{ path: '$.0.0', text: 'a' }],
				bank: [{ id: 'chip-0', text: 'a' }],
				candidateCount: 3,
			};
			expect(blankTree(puzzle, EMPTY_PROGRESS)[1]).toBe(puzzle.tree[1]);
		});

		it('a branch leading only to a filled slot is the tree’s own', () => {
			const puzzle: Puzzle = {
				tree: [['define', ['square', 'x'], ['*', 'x', 'x']]],
				slots: [
					{ path: '$.0.1.0', text: 'square' },
					{ path: '$.0.2.0', text: '*' },
				],
				bank: [
					{ id: 'chip-0', text: '*' },
					{ id: 'chip-1', text: 'square' },
				],
				candidateCount: 6,
			};
			expect(
				sexpAt(
					blankTree(puzzle, { filled: { '$.0.2.0': 'chip-0' }, refused: 0 }),
					'$.0.2',
				),
			).toBe(sexpAt(puzzle.tree, '$.0.2'));
		});

		it('a branch on the path to an open slot is new', () => {
			const puzzle: Puzzle = {
				tree: [['define', ['square', 'x'], ['*', 'x', 'x']]],
				slots: [{ path: '$.0.1.0', text: 'square' }],
				bank: [{ id: 'chip-0', text: 'square' }],
				candidateCount: 6,
			};
			expect(sexpAt(blankTree(puzzle, EMPTY_PROGRESS), '$.0.1')).not.toBe(
				sexpAt(puzzle.tree, '$.0.1'),
			);
		});

		it.each([['$.0'], ['$.0.1']])(
			'the rebuilt branch at %s is frozen',
			(path) => {
				const puzzle: Puzzle = {
					tree: [['define', ['square', 'x'], ['*', 'x', 'x']]],
					slots: [{ path: '$.0.1.0', text: 'square' }],
					bank: [{ id: 'chip-0', text: 'square' }],
					candidateCount: 6,
				};
				expect(
					Object.isFrozen(sexpAt(blankTree(puzzle, EMPTY_PROGRESS), path)),
				).toBe(true);
			},
		);

		it('the rebuilt sequence is frozen', () => {
			const puzzle: Puzzle = {
				tree: ['1', '2', '3'],
				slots: [{ path: '$.1', text: '2' }],
				bank: [{ id: 'chip-0', text: '2' }],
				candidateCount: 3,
			};
			expect(Object.isFrozen(blankTree(puzzle, EMPTY_PROGRESS))).toBe(true);
		});

		it('a branch of a tree left mutable on the path to an open slot stays mutable', () => {
			const tree = [['define', ['square', 'x'], ['*', 'x', 'x']]];
			const puzzle: Puzzle = {
				tree,
				slots: [{ path: '$.0.1.0', text: 'square' }],
				bank: [{ id: 'chip-0', text: 'square' }],
				candidateCount: 6,
			};
			blankTree(puzzle, EMPTY_PROGRESS);
			expect(Object.isFrozen(sexpAt(tree, '$.0.1'))).toBe(false);
		});

		it('no open slot → a tree left mutable stays mutable', () => {
			const tree = [['*', 'x']];
			const puzzle: Puzzle = {
				tree,
				slots: [{ path: '$.0.1', text: 'x' }],
				bank: [{ id: 'chip-0', text: 'x' }],
				candidateCount: 2,
			};
			blankTree(puzzle, { filled: { '$.0.1': 'chip-0' }, refused: 0 });
			expect(Object.isFrozen(tree)).toBe(false);
		});

		it('an untouched branch of a tree left mutable stays mutable', () => {
			const tree = [['define', ['square', 'x'], ['*', 'x', 'x']]];
			const puzzle: Puzzle = {
				tree,
				slots: [{ path: '$.0.1.0', text: 'square' }],
				bank: [{ id: 'chip-0', text: 'square' }],
				candidateCount: 6,
			};
			blankTree(puzzle, EMPTY_PROGRESS);
			expect(Object.isFrozen(sexpAt(tree, '$.0.2'))).toBe(false);
		});

		it('the tree is unchanged', () => {
			const tree = [['define', ['square', 'x'], ['*', 'x', 'x']]];
			const puzzle: Puzzle = {
				tree,
				slots: [{ path: '$.0.1.0', text: 'square' }],
				bank: [{ id: 'chip-0', text: 'square' }],
				candidateCount: 6,
			};
			blankTree(puzzle, EMPTY_PROGRESS);
			expect(tree).toEqual([['define', ['square', 'x'], ['*', 'x', 'x']]]);
		});
	});
});
