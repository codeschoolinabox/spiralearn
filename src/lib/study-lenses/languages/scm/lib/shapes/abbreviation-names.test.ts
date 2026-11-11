import { describe, expect, it } from 'vitest';

import ABBREVIATION_NAMES from './abbreviation-names.js';

describe('ABBREVIATION_NAMES', () => {
	describe('one', () => {
		it('names the four reader abbreviations', () => {
			expect(ABBREVIATION_NAMES["'"]).toBe('quote');
			expect(ABBREVIATION_NAMES['`']).toBe('quasiquote');
			expect(ABBREVIATION_NAMES[',']).toBe('unquote');
			expect(ABBREVIATION_NAMES[',@']).toBe('unquote-splicing');
		});
	});

	describe('boundary', () => {
		it('holds nothing else', () => {
			expect(Object.keys(ABBREVIATION_NAMES)).toHaveLength(4);
		});

		it('the splicing form is keyed by both its characters, not just the comma', () => {
			expect(ABBREVIATION_NAMES[',@']).not.toBe(ABBREVIATION_NAMES[',']);
		});

		it('an ordinary symbol is not an abbreviation', () => {
			expect(ABBREVIATION_NAMES['x']).toBeUndefined();
		});
	});

	describe('exception', () => {
		it('is frozen — a consumer cannot teach it a new abbreviation', () => {
			expect(Object.isFrozen(ABBREVIATION_NAMES)).toBe(true);
		});

		it('an unknown symbol misses rather than inheriting from the prototype', () => {
			expect(ABBREVIATION_NAMES['constructor']).toBeUndefined();
			expect(Object.getPrototypeOf(ABBREVIATION_NAMES)).toBeNull();
		});
	});
});
