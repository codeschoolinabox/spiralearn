import { describe, expect, it } from 'vitest';

import isConsPair from './is-cons-pair.js';

describe('isConsPair', () => {
	describe('one', () => {
		it.skip('a two-member tuple is a pair', () => {
			expect(isConsPair(['a', null])).toBe(true);
		});
	});

	describe('zero — everything else has no parts', () => {
		it.skip('an atom is not a pair', () => {
			expect(isConsPair('42')).toBe(false);
		});

		it.skip('the empty list is not a pair', () => {
			expect(isConsPair(null as never)).toBe(false);
		});
	});

	describe('many', () => {
		it.skip('a nested pair is still a pair', () => {
			expect(isConsPair([['a', null], null])).toBe(true);
		});

		it.skip('an improper pair — an atom in the cdr — is a pair', () => {
			expect(isConsPair(['1', '3'])).toBe(true);
		});
	});

	describe('simple — it narrows, so a consumer reaches car and cdr without a cast', () => {
		it.skip('a positive result exposes exactly two members', () => {
			const cell: unknown = ['a', null];
			if (isConsPair(cell as never)) {
				expect(cell).toHaveLength(2);
			}
		});
	});
});
