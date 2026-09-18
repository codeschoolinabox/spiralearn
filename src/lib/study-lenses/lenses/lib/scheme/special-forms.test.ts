import { describe, expect, it } from 'vitest';

import SPECIAL_FORMS from './special-forms.js';

describe('SPECIAL_FORMS', () => {
	describe('one', () => {
		it.skip('holds SICP core binding and abstraction forms', () => {
			for (const name of ['define', 'lambda', 'let', 'if', 'cond']) {
				expect(SPECIAL_FORMS.has(name)).toBe(true);
			}
		});

		it.skip('holds the four abbreviation names, so an expanded head still marks', () => {
			for (const name of [
				'quote',
				'quasiquote',
				'unquote',
				'unquote-splicing',
			]) {
				expect(SPECIAL_FORMS.has(name)).toBe(true);
			}
		});
	});

	describe('boundary — it is an EDITORIAL list, deliberately short', () => {
		it.skip('does not claim ordinary procedures', () => {
			for (const name of ['car', 'cdr', 'cons', 'list', 'display', '+']) {
				expect(SPECIAL_FORMS.has(name)).toBe(false);
			}
		});

		it.skip('stays small enough for a human to argue with', () => {
			expect(SPECIAL_FORMS.size).toBeLessThanOrEqual(30);
		});

		it.skip('is case-sensitive and exact — no normalisation', () => {
			expect(SPECIAL_FORMS.has('Define')).toBe(false);
			expect(SPECIAL_FORMS.has('set!')).toBe(true);
		});
	});
});
