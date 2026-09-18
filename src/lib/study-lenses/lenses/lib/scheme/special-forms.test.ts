import { describe, expect, it } from 'vitest';

import SPECIAL_FORMS from './special-forms.js';

describe('SPECIAL_FORMS', () => {
	describe('one', () => {
		it('holds SICP core binding and abstraction forms', () => {
			for (const name of ['define', 'lambda', 'let', 'if', 'cond']) {
				expect(SPECIAL_FORMS[name]).toBe(true);
			}
		});

		it('holds the four abbreviation names, so an expanded head still marks', () => {
			for (const name of [
				'quote',
				'quasiquote',
				'unquote',
				'unquote-splicing',
			]) {
				expect(SPECIAL_FORMS[name]).toBe(true);
			}
		});
	});

	describe('boundary — it is an EDITORIAL list, deliberately short', () => {
		it('does not claim ordinary procedures', () => {
			for (const name of ['car', 'cdr', 'cons', 'list', 'display', '+']) {
				expect(SPECIAL_FORMS[name]).toBeUndefined();
			}
		});

		it('stays small enough for a human to argue with', () => {
			expect(Object.keys(SPECIAL_FORMS).length).toBeLessThanOrEqual(30);
		});

		it('is case-sensitive and exact — no normalisation', () => {
			expect(SPECIAL_FORMS['Define']).toBeUndefined();
			expect(SPECIAL_FORMS['set!']).toBe(true);
		});
	});

	describe('exception — nine lenses share this list', () => {
		it('is frozen, so no consumer can edit the editorial judgement', () => {
			expect(Object.isFrozen(SPECIAL_FORMS)).toBe(true);
		});

		it('an unknown symbol misses rather than inheriting from the prototype', () => {
			expect(SPECIAL_FORMS['toString']).toBeUndefined();
			expect(Object.getPrototypeOf(SPECIAL_FORMS)).toBeNull();
		});

		it('survives JSON, which a Set would not', () => {
			const serialized = JSON.stringify(SPECIAL_FORMS);
			expect(JSON.parse(serialized)['define']).toBe(true);
		});
	});
});
