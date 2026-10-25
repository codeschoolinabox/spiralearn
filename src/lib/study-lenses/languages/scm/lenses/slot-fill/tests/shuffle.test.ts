import { describe, expect, it } from 'vitest';

import shuffle from '../shuffle.js';

describe.skip('shuffle', () => {
	describe('zero and one item', () => {
		it('an empty list → an empty list', () => {
			expect(shuffle([], () => 0.5)).toEqual([]);
		});

		it('an empty list → a new array, not the one given', () => {
			const items: string[] = [];
			expect(shuffle(items, () => 0.5)).not.toBe(items);
		});

		it('one item → that item', () => {
			expect(shuffle(['a'], () => 0.5)).toEqual(['a']);
		});

		it('one item → no draw is asked for', () => {
			const asked: number[] = [];
			shuffle(['a'], (index) => {
				asked.push(index);
				return 0.5;
			});
			expect(asked).toEqual([]);
		});
	});

	describe('many items', () => {
		it('draws 0.9, 0.1, 0.6 → c b a d', () => {
			const draws = [0.9, 0.1, 0.6];
			expect(
				shuffle(['a', 'b', 'c', 'd'], (index) => draws[index] ?? Number.NaN),
			).toEqual(['c', 'b', 'a', 'd']);
		});

		it('draws 0.1, 0.5, 0.9 → d c b a', () => {
			const draws = [0.1, 0.5, 0.9];
			expect(
				shuffle(['a', 'b', 'c', 'd'], (index) => draws[index] ?? Number.NaN),
			).toEqual(['d', 'c', 'b', 'a']);
		});

		it('every draw 0 → b c d a', () => {
			expect(shuffle(['a', 'b', 'c', 'd'], () => 0)).toEqual([
				'b',
				'c',
				'd',
				'a',
			]);
		});

		it('every draw just below 1 → the order given', () => {
			expect(shuffle(['a', 'b', 'c', 'd'], () => 0.999)).toEqual([
				'a',
				'b',
				'c',
				'd',
			]);
		});

		it('four items → draws 0, 1 and 2 are asked for, in that order', () => {
			const asked: number[] = [];
			shuffle(['a', 'b', 'c', 'd'], (index) => {
				asked.push(index);
				return 0.5;
			});
			expect(asked).toEqual([0, 1, 2]);
		});

		it('repeated items are kept, each one', () => {
			expect(shuffle(['x', 'x', '*'], () => 0)).toEqual(['x', '*', 'x']);
		});
	});

	describe('a draw outside [0, 1)', () => {
		it.each([
			['1', 1],
			['-0.1', -0.1],
			['NaN', Number.NaN],
			['Infinity', Number.POSITIVE_INFINITY],
			['-Infinity', Number.NEGATIVE_INFINITY],
		])('every draw %s → read as 0: b c d a', (_label, draw) => {
			expect(shuffle(['a', 'b', 'c', 'd'], () => draw)).toEqual([
				'b',
				'c',
				'd',
				'a',
			]);
		});

		it('one draw out of range among good ones → only that one is read as 0', () => {
			const draws = [0.9, Number.NaN, 0.6];
			expect(
				shuffle(['a', 'b', 'c', 'd'], (index) => draws[index] ?? Number.NaN),
			).toEqual(['c', 'b', 'a', 'd']);
		});

		it('a draw out of range → no throw', () => {
			expect(() => shuffle(['a', 'b', 'c'], () => 7)).not.toThrow();
		});
	});

	describe('what it returns', () => {
		it('the result is frozen', () => {
			expect(Object.isFrozen(shuffle(['a', 'b', 'c'], () => 0.5))).toBe(true);
		});

		it('the list given is unchanged', () => {
			const items = ['a', 'b', 'c', 'd'];
			shuffle(items, () => 0);
			expect(items).toEqual(['a', 'b', 'c', 'd']);
		});

		it('the list given stays unfrozen', () => {
			const items = ['a', 'b', 'c'];
			shuffle(items, () => 0);
			expect(Object.isFrozen(items)).toBe(false);
		});

		it('a frozen list is accepted', () => {
			expect(shuffle(Object.freeze(['a', 'b']), () => 0)).toEqual(['b', 'a']);
		});

		it('the items are the ones given, not copies', () => {
			const item = { name: 'a' };
			expect(shuffle([item], () => 0)[0]).toBe(item);
		});

		it('an item stays unfrozen', () => {
			const item = { name: 'a' };
			shuffle([item, { name: 'b' }], () => 0);
			expect(Object.isFrozen(item)).toBe(false);
		});
	});
});
