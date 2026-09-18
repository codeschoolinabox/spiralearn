import { describe, expect, it } from 'vitest';

import abbreviateLeaf from './abbreviate-leaf.js';

describe('abbreviateLeaf', () => {
	describe('zero', () => {
		it.skip('an empty label stays empty', () => {
			expect(abbreviateLeaf('', 8)).toBe('');
		});
	});

	describe('one — a label that already fits is untouched', () => {
		it.skip('a short name is returned as written', () => {
			expect(abbreviateLeaf('x', 8)).toBe('x');
		});

		it.skip('a name exactly at the limit is not shortened', () => {
			expect(abbreviateLeaf('abcdefgh', 8)).toBe('abcdefgh');
		});
	});

	describe('many — a hyphenated name becomes its initials', () => {
		it.skip('sum-of-squares becomes s-o-s', () => {
			expect(abbreviateLeaf('sum-of-squares', 6)).toBe('s-o-s');
		});

		it.skip('the initials keep the hyphens, so the shape is still readable', () => {
			expect(abbreviateLeaf('a-very-long-hyphenated-name', 6)).toContain('-');
		});
	});

	describe('boundary', () => {
		it.skip('a long name with no hyphen truncates and says so', () => {
			const short = abbreviateLeaf('aVeryLongIdentifierName', 8);
			expect(short.length).toBeLessThanOrEqual(9);
			expect(short.endsWith('…')).toBe(true);
		});

		it.skip('a zero limit does not throw', () => {
			expect(() => abbreviateLeaf('anything', 0)).not.toThrow();
		});
	});

	describe('simple — LABELS ONLY, and never a weight', () => {
		it.skip('two names of equal length can abbreviate to different lengths', () => {
			const hyphenated = abbreviateLeaf('a-b-c-d-e-f', 4);
			const plain = abbreviateLeaf('abcdefghijk', 4);
			expect(hyphenated).not.toBe(plain);
		});
	});
});
