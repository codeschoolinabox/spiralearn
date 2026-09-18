import { describe, expect, it } from 'vitest';

import skimCons from '../../../lib/scheming/skimming/skim-cons.js';

import consAsSexp from './cons-as-sexp.js';

describe('consAsSexp', () => {
	describe('zero', () => {
		it.skip('nothing re-shapes to nothing', () => {
			expect(consAsSexp([])).toEqual([]);
		});

		it.skip('the empty list becomes a drawable leaf, because nothing is not a sexp', () => {
			expect(consAsSexp([null])).toEqual(['()']);
		});
	});

	describe('one', () => {
		it.skip('an atom stays a leaf', () => {
			expect(consAsSexp(['42'])).toEqual(['42']);
		});

		it.skip('a pair becomes a two-member branch', () => {
			expect(consAsSexp([['a', null]])).toEqual([['a', '()']]);
		});
	});

	describe('many — step 0 is the car, step 1 the cdr', () => {
		it.skip('a chain re-shapes into nested two-member branches', () => {
			expect(consAsSexp([['1', ['2', null]]])).toEqual([['1', ['2', '()']]]);
		});

		it.skip('every branch it produces has exactly two members', () => {
			const reshaped = consAsSexp(skimCons('(1 2 3)').tree);
			const check = (node: unknown): void => {
				if (!Array.isArray(node)) return;
				expect(node).toHaveLength(2);
				for (const member of node) check(member);
			};
			for (const node of reshaped) check(node);
		});
	});

	describe('boundary — the improper tail is the whole reason this exists', () => {
		it.skip('a dotted pair puts an atom where the empty list would be', () => {
			const reshaped = consAsSexp(skimCons('(1 2 . 3)').tree);
			let cell: unknown = reshaped[0];
			while (Array.isArray(cell)) cell = cell[1];
			expect(cell).toBe('3');
		});

		it.skip('a proper list ends in the empty-list leaf instead', () => {
			const reshaped = consAsSexp(skimCons('(1 2 3)').tree);
			let cell: unknown = reshaped[0];
			while (Array.isArray(cell)) cell = cell[1];
			expect(cell).toBe('()');
		});
	});
});
