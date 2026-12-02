import { describe, expect, it } from 'vitest';
import renderReport from '../render-report.mjs';

const WARN = {
	path: 'a.md',
	line: 3,
	words: 31,
	level: 'warn',
	opening: 'w1 w2 w3 w4 w5 w6 w7 w8',
} as const;
const BLOCK = {
	...WARN,
	path: 'b/c.md',
	line: 9,
	words: 46,
	level: 'block',
} as const;

describe('renderReport', () => {
	describe('zero', () => {
		it.skip('no findings → the total line alone', () => {
			expect(renderReport([], 2)).toEqual([
				'0 block, 0 warn in 2 files (warn above 30 words, block above 45)',
			]);
		});
	});

	describe('one', () => {
		it.skip('one warning, then the total', () => {
			expect(renderReport([WARN], 1)).toEqual([
				'a.md:3: warn: 31 words: w1 w2 w3 w4 w5 w6 w7 w8…',
				'0 block, 1 warn in 1 files (warn above 30 words, block above 45)',
			]);
		});
	});

	describe('many', () => {
		it.skip('findings keep the order given; the total counts each level', () => {
			expect(renderReport([BLOCK, WARN, BLOCK], 3)).toEqual([
				'b/c.md:9: block: 46 words: w1 w2 w3 w4 w5 w6 w7 w8…',
				'a.md:3: warn: 31 words: w1 w2 w3 w4 w5 w6 w7 w8…',
				'b/c.md:9: block: 46 words: w1 w2 w3 w4 w5 w6 w7 w8…',
				'2 block, 1 warn in 3 files (warn above 30 words, block above 45)',
			]);
		});
	});
});
