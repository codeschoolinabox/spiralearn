import { describe, expect, it } from 'vitest';

import type { SexpSequence } from '../../../lib/skimming/types.js';
import buildPuzzle from '../build-puzzle.js';

// Trees are `skim`'s own output for the sources named. A constant series of
// 0.99 reorders nothing, so most expected puzzles can be read off the source:
// the first candidates lifted, the vocabulary in order, the bank as dealt. A
// series that is 0 on one part only (`index % 3`) shows which part each choice
// reads.
describe('buildPuzzle', () => {
	describe('controls out of range → RangeError, before any draw', () => {
		it.each([
			['NaN', Number.NaN],
			['Infinity', Number.POSITIVE_INFINITY],
			['-Infinity', Number.NEGATIVE_INFINITY],
			['-0.1', -0.1],
			['1.1', 1.1],
			["the string '0.5'", '0.5' as unknown as number],
			['missing', undefined as unknown as number],
		])('a fraction of %s → RangeError', (_label, fraction) => {
			expect(() =>
				buildPuzzle([['a', 'b']], { fraction, decoys: 0 }, () => 0.99),
			).toThrow(RangeError);
		});

		it.each([
			['-1', -1],
			['2.5', 2.5],
			['NaN', Number.NaN],
			['Infinity', Number.POSITIVE_INFINITY],
			["the string '2'", '2' as unknown as number],
			['missing', undefined as unknown as number],
		])('a decoy count of %s → RangeError', (_label, decoys) => {
			expect(() =>
				buildPuzzle([['a', 'b']], { fraction: 0.5, decoys }, () => 0.99),
			).toThrow(RangeError);
		});

		it('a bad fraction → the message names the fraction and its value', () => {
			expect(() =>
				buildPuzzle([['a']], { fraction: 2, decoys: 0 }, () => 0.99),
			).toThrow(/fraction.*\b2\b/);
		});

		it('a fraction that is the string 0.5 → the message shows it quoted', () => {
			expect(() =>
				buildPuzzle(
					[['a']],
					{ fraction: '0.5' as unknown as number, decoys: 0 },
					() => 0.99,
				),
			).toThrow(/fraction.*"0\.5"/);
		});

		it('a fraction of null → the message shows null', () => {
			expect(() =>
				buildPuzzle(
					[['a']],
					{ fraction: null as unknown as number, decoys: 0 },
					() => 0.99,
				),
			).toThrow(/fraction must be .*, got null$/);
		});

		it('a fraction of 2 → the message shows 2', () => {
			expect(() =>
				buildPuzzle([['a']], { fraction: 2, decoys: 0 }, () => 0.99),
			).toThrow(/fraction must be .*, got 2$/);
		});

		it('a fraction of 2 → the message does not quote it', () => {
			expect(() =>
				buildPuzzle([['a']], { fraction: 2, decoys: 0 }, () => 0.99),
			).toThrow(/^(?!.*"2")/s);
		});

		it('a fraction that is a function → the message shows its kind, not its source', () => {
			expect(() =>
				buildPuzzle(
					[['a']],
					{ fraction: (() => 0.5) as unknown as number, decoys: 0 },
					() => 0.99,
				),
			).toThrow(/fraction must be .*, got \[object Function\]$/);
		});

		it('a bad decoy count → the message names the decoys and the value', () => {
			expect(() =>
				buildPuzzle([['a']], { fraction: 0.5, decoys: -3 }, () => 0.99),
			).toThrow(/decoys.*-3/);
		});

		it('both bad → the fraction is checked first', () => {
			expect(() =>
				buildPuzzle([['a']], { fraction: 2, decoys: -3 }, () => 0.99),
			).toThrow(/fraction/);
		});

		it('a fraction with no string form → still a RangeError, never a TypeError', () => {
			expect(() =>
				buildPuzzle(
					[['a']],
					{ fraction: Object.create(null) as number, decoys: 0 },
					() => 0.99,
				),
			).toThrow(RangeError);
		});

		it('a decoy count with no string form → still a RangeError, never a TypeError', () => {
			expect(() =>
				buildPuzzle(
					[['a']],
					{ fraction: 0.5, decoys: Object.create(null) as number },
					() => 0.99,
				),
			).toThrow(RangeError);
		});

		it('a bad control → no draw before the throw', () => {
			expect(() =>
				buildPuzzle([['a', 'b']], { fraction: 0.5, decoys: -1 }, () => {
					throw new Error('a draw was asked for');
				}),
			).toThrow(RangeError);
		});
	});

	describe('controls at their bounds are accepted', () => {
		it.each([
			['fraction 0', { fraction: 0, decoys: 0 }],
			['fraction 1', { fraction: 1, decoys: 0 }],
			['decoys 0', { fraction: 0.5, decoys: 0 }],
			['a large decoy count', { fraction: 0.5, decoys: 1000 }],
			[
				'a decoy count past the safe integers',
				{ fraction: 0.5, decoys: 2 ** 53 },
			],
			['fraction -0', { fraction: -0, decoys: 0 }],
		])('%s → no throw', (_label, controls) => {
			expect(() =>
				buildPuzzle([['a', 'b']], controls, () => 0.99),
			).not.toThrow();
		});
	});

	describe('the puzzle', () => {
		it('an empty tree → no slot, no chip, no candidate', () => {
			expect(buildPuzzle([], { fraction: 0.5, decoys: 3 }, () => 0.99)).toEqual(
				{
					tree: [],
					slots: [],
					bank: [],
					candidateCount: 0,
				},
			);
		});

		it('fraction 0 → no slot and no chip, the candidates still counted', () => {
			expect(
				buildPuzzle(['1', '2', '3'], { fraction: 0, decoys: 3 }, () => 0.99),
			).toEqual({
				tree: ['1', '2', '3'],
				slots: [],
				bank: [],
				candidateCount: 3,
			});
		});

		it('(define (square x) (* x x)), half, no decoys → three slots and their three chips', () => {
			expect(
				buildPuzzle(
					[['define', ['square', 'x'], ['*', 'x', 'x']]],
					{ fraction: 0.5, decoys: 0 },
					() => 0.99,
				),
			).toEqual({
				tree: [['define', ['square', 'x'], ['*', 'x', 'x']]],
				slots: [
					{ path: '$.0.0', text: 'define' },
					{ path: '$.0.1.0', text: 'square' },
					{ path: '$.0.1.1', text: 'x' },
				],
				bank: [
					{ id: 'chip-0', text: 'define' },
					{ id: 'chip-1', text: 'square' },
					{ id: 'chip-2', text: 'x' },
				],
				candidateCount: 6,
			});
		});

		it('the same with two decoys → the slots’ chips, then * and defun', () => {
			expect(
				buildPuzzle(
					[['define', ['square', 'x'], ['*', 'x', 'x']]],
					{ fraction: 0.5, decoys: 2 },
					() => 0.99,
				).bank,
			).toEqual([
				{ id: 'chip-0', text: 'define' },
				{ id: 'chip-1', text: 'square' },
				{ id: 'chip-2', text: 'x' },
				{ id: 'chip-3', text: '*' },
				{ id: 'chip-4', text: 'defun' },
			]);
		});

		it('1 2 3, a tenth, eight decoys → one slot and two decoys', () => {
			expect(
				buildPuzzle(['1', '2', '3'], { fraction: 0.1, decoys: 8 }, () => 0.99)
					.bank,
			).toEqual([
				{ id: 'chip-0', text: '1' },
				{ id: 'chip-1', text: '2' },
				{ id: 'chip-2', text: '3' },
			]);
		});

		it('a branch of eleven, all lifted → the slots in document order, $.0.10 last', () => {
			expect(
				buildPuzzle(
					[['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i', 'j', 'k']],
					{ fraction: 1, decoys: 0 },
					() => 0,
				).slots.map((slot) => slot.path),
			).toEqual([
				'$.0.0',
				'$.0.1',
				'$.0.2',
				'$.0.3',
				'$.0.4',
				'$.0.5',
				'$.0.6',
				'$.0.7',
				'$.0.8',
				'$.0.9',
				'$.0.10',
			]);
		});
	});

	describe('each choice reads its own part of the series', () => {
		it('fraction 1 → the slots are still chosen through the lifting part: draws 0 and 3 for three candidates', () => {
			const asked: number[] = [];
			buildPuzzle([['a', 'b', 'c']], { fraction: 1, decoys: 0 }, (index) => {
				asked.push(index);
				return 0.99;
			});
			expect(asked.filter((index) => index % 3 === 0)).toEqual([0, 3]);
		});

		it('factorial, a quarter, two decoys → the lifting part asks draws 3i only', () => {
			const asked: number[] = [];
			buildPuzzle(
				[
					[
						'define',
						['fact', 'n'],
						['if', ['=', 'n', '0'], '1', ['*', 'n', ['fact', ['-', 'n', '1']]]],
					],
				],
				{ fraction: 0.25, decoys: 2 },
				(index) => {
					asked.push(index);
					return 0.99;
				},
			);
			expect(
				asked.filter((index) => index % 3 === 0).toSorted((a, b) => a - b),
			).toEqual([0, 3, 6, 9, 12, 15, 18, 21, 24, 27, 30, 33, 36]);
		});

		it('the same → the decoys’ part asks draws 3i + 1 only', () => {
			const asked: number[] = [];
			buildPuzzle(
				[
					[
						'define',
						['fact', 'n'],
						['if', ['=', 'n', '0'], '1', ['*', 'n', ['fact', ['-', 'n', '1']]]],
					],
				],
				{ fraction: 0.25, decoys: 2 },
				(index) => {
					asked.push(index);
					return 0.99;
				},
			);
			expect(
				asked.filter((index) => index % 3 === 1).toSorted((a, b) => a - b),
			).toEqual([1, 4, 7, 10]);
		});

		it('the same → the dealing part asks draws 3i + 2 only', () => {
			const asked: number[] = [];
			buildPuzzle(
				[
					[
						'define',
						['fact', 'n'],
						['if', ['=', 'n', '0'], '1', ['*', 'n', ['fact', ['-', 'n', '1']]]],
					],
				],
				{ fraction: 0.25, decoys: 2 },
				(index) => {
					asked.push(index);
					return 0.99;
				},
			);
			expect(
				asked.filter((index) => index % 3 === 2).toSorted((a, b) => a - b),
			).toEqual([2, 5, 8, 11, 14]);
		});

		it('zeros on the lifting part only → square, x and * lifted', () => {
			expect(
				buildPuzzle(
					[['define', ['square', 'x'], ['*', 'x', 'x']]],
					{ fraction: 0.5, decoys: 2 },
					(index) => (index % 3 === 0 ? 0 : 0.99),
				),
			).toEqual({
				tree: [['define', ['square', 'x'], ['*', 'x', 'x']]],
				slots: [
					{ path: '$.0.1.0', text: 'square' },
					{ path: '$.0.1.1', text: 'x' },
					{ path: '$.0.2.0', text: '*' },
				],
				bank: [
					{ id: 'chip-0', text: 'square' },
					{ id: 'chip-1', text: 'x' },
					{ id: 'chip-2', text: '*' },
					{ id: 'chip-3', text: 'define' },
					{ id: 'chip-4', text: '/' },
				],
				candidateCount: 6,
			});
		});

		it('zeros on the decoys’ part only → factorial’s vocabulary reordered: 0, 1, * instead of =, 0, 1', () => {
			expect(
				buildPuzzle(
					[
						[
							'define',
							['fact', 'n'],
							[
								'if',
								['=', 'n', '0'],
								'1',
								['*', 'n', ['fact', ['-', 'n', '1']]],
							],
						],
					],
					{ fraction: 0.25, decoys: 3 },
					(index) => (index % 3 === 1 ? 0 : 0.99),
				).bank.map((chip) => chip.text),
			).toEqual(['define', 'fact', 'n', 'if', '0', '1', '*']);
		});

		it('the same with no zeros → =, 0, 1', () => {
			expect(
				buildPuzzle(
					[
						[
							'define',
							['fact', 'n'],
							[
								'if',
								['=', 'n', '0'],
								'1',
								['*', 'n', ['fact', ['-', 'n', '1']]],
							],
						],
					],
					{ fraction: 0.25, decoys: 3 },
					() => 0.99,
				).bank.map((chip) => chip.text),
			).toEqual(['define', 'fact', 'n', 'if', '=', '0', '1']);
		});

		it('zeros on the dealing part only → the same slots, the bank reordered, ids by place', () => {
			expect(
				buildPuzzle(
					[['define', ['square', 'x'], ['*', 'x', 'x']]],
					{ fraction: 0.5, decoys: 2 },
					(index) => (index % 3 === 2 ? 0 : 0.99),
				).bank,
			).toEqual([
				{ id: 'chip-0', text: 'square' },
				{ id: 'chip-1', text: 'x' },
				{ id: 'chip-2', text: '*' },
				{ id: 'chip-3', text: 'defun' },
				{ id: 'chip-4', text: 'define' },
			]);
		});
	});

	describe('what it returns', () => {
		it('the tree is the one given', () => {
			const tree: SexpSequence = [['a', 'b']];
			expect(
				buildPuzzle(tree, { fraction: 0.5, decoys: 1 }, () => 0.99).tree,
			).toBe(tree);
		});

		it('a series answering NaN → no throw: it is no control', () => {
			expect(() =>
				buildPuzzle(
					[['a', 'b', 'c']],
					{ fraction: 0.5, decoys: 1 },
					() => Number.NaN,
				),
			).not.toThrow();
		});

		it('a tree left mutable → the sequence itself stays mutable', () => {
			const tree = [['a', ['b', 'c']]];
			buildPuzzle(tree, { fraction: 0.5, decoys: 1 }, () => 0.99);
			expect(Object.isFrozen(tree)).toBe(false);
		});

		it('the slots are frozen', () => {
			expect(
				Object.isFrozen(
					buildPuzzle([['a', 'b']], { fraction: 0.5, decoys: 1 }, () => 0.99)
						.slots,
				),
			).toBe(true);
		});

		it('a tree left mutable → its first form stays mutable', () => {
			const tree = [['a', ['b', 'c']]];
			buildPuzzle(tree, { fraction: 0.5, decoys: 1 }, () => 0.99);
			expect(Object.isFrozen(tree[0])).toBe(false);
		});

		it('the puzzle is frozen', () => {
			expect(
				Object.isFrozen(
					buildPuzzle([['a', 'b']], { fraction: 0.5, decoys: 1 }, () => 0.99),
				),
			).toBe(true);
		});

		it('the bank is frozen', () => {
			expect(
				Object.isFrozen(
					buildPuzzle([['a', 'b']], { fraction: 0.5, decoys: 1 }, () => 0.99)
						.bank,
				),
			).toBe(true);
		});

		it('every chip of a bank of three is frozen', () => {
			const { bank } = buildPuzzle(
				[['a', 'b', 'c']],
				{ fraction: 1, decoys: 0 },
				() => 0.99,
			);
			expect(bank.map((chip) => Object.isFrozen(chip))).toEqual([
				true,
				true,
				true,
			]);
		});

		it('each chip is frozen', () => {
			expect(
				Object.isFrozen(
					buildPuzzle([['a', 'b']], { fraction: 0.5, decoys: 1 }, () => 0.99)
						.bank[0],
				),
			).toBe(true);
		});
	});
});
