import { describe, expect, it } from 'vitest';
import lineAt from '../line-at.mjs';

describe('lineAt', () => {
	describe('one', () => {
		it('an offset in a one-line paragraph is on its line', () => {
			expect(lineAt([{ line: 4, offset: 0 }], 3)).toBe(4);
		});
	});

	describe('many', () => {
		it('an offset in the first line is on the first line', () => {
			expect(
				lineAt(
					[
						{ line: 7, offset: 0 },
						{ line: 8, offset: 11 },
						{ line: 9, offset: 20 },
					],
					5,
				),
			).toBe(7);
		});

		it('an offset in the middle line is on the middle line', () => {
			expect(
				lineAt(
					[
						{ line: 7, offset: 0 },
						{ line: 8, offset: 11 },
						{ line: 9, offset: 20 },
					],
					15,
				),
			).toBe(8);
		});

		it('an offset in the last line is on the last line', () => {
			expect(
				lineAt(
					[
						{ line: 7, offset: 0 },
						{ line: 8, offset: 11 },
						{ line: 9, offset: 20 },
					],
					25,
				),
			).toBe(9);
		});
	});

	describe('boundaries', () => {
		it('an offset at a line start is on that line', () => {
			expect(
				lineAt(
					[
						{ line: 7, offset: 0 },
						{ line: 8, offset: 11 },
						{ line: 9, offset: 20 },
					],
					11,
				),
			).toBe(8);
		});

		it('the space joining two lines is on the earlier one', () => {
			expect(
				lineAt(
					[
						{ line: 7, offset: 0 },
						{ line: 8, offset: 11 },
						{ line: 9, offset: 20 },
					],
					10,
				),
			).toBe(7);
		});

		it('an offset below every start is on the first line', () => {
			expect(
				lineAt(
					[
						{ line: 7, offset: 0 },
						{ line: 8, offset: 11 },
						{ line: 9, offset: 20 },
					],
					-1,
				),
			).toBe(7);
		});

		it('an offset past the text is on the last line', () => {
			expect(
				lineAt(
					[
						{ line: 7, offset: 0 },
						{ line: 8, offset: 11 },
						{ line: 9, offset: 20 },
					],
					400,
				),
			).toBe(9);
		});
	});

	describe('exceptions', () => {
		it('no start throws an Error', () => {
			expect(() => lineAt([], 0)).toThrow(Error);
		});

		it('no start throws an Error by name, not a TypeError', () => {
			expect(() => lineAt([], 0)).toThrow(
				expect.objectContaining({ name: 'Error' }),
			);
		});
	});
});
