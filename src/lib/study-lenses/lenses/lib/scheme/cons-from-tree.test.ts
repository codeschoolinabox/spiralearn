import { describe, expect, it } from 'vitest';

import consFromTree from './cons-from-tree.js';

describe('consFromTree', () => {
	describe('zero', () => {
		it.skip('an empty tree derives no cells', () => {
			expect(consFromTree([])).toEqual([]);
		});

		it.skip('an empty form derives the empty list, not a pair', () => {
			expect(consFromTree([[]])).toEqual([null]);
		});
	});

	describe('one', () => {
		it.skip('a lone atom stays an atom', () => {
			expect(consFromTree(['42'])).toEqual(['42']);
		});

		it.skip('a one-member form is one pair whose cdr is the empty list', () => {
			expect(consFromTree([['a']])).toEqual([['a', null]]);
		});
	});

	describe('many — right-nested, which is what a list IS', () => {
		it.skip('three members become a right-leaning chain ending in null', () => {
			expect(consFromTree([['1', '2', '3']])).toEqual([
				['1', ['2', ['3', null]]],
			]);
		});

		it.skip('nesting is preserved inside the car', () => {
			expect(consFromTree([['a', ['b']]])).toEqual([
				['a', [['b', null], null]],
			]);
		});
	});

	describe('boundary — EXACT, because an element array cannot lie', () => {
		it.skip('a derived list is always proper: the last cdr is the empty list', () => {
			const derived = consFromTree([['1', '2', '3']])[0];
			let cell = derived;
			while (Array.isArray(cell)) cell = cell[1] as never;
			expect(cell).toBeNull();
		});

		it.skip('a dot in an element array is an ordinary member, not a tail marker', () => {
			const derived = consFromTree([['1', '2', '.', '3']]);
			let cell = derived[0];
			while (Array.isArray(cell)) cell = cell[1] as never;
			expect(cell).toBeNull();
		});
	});
});
