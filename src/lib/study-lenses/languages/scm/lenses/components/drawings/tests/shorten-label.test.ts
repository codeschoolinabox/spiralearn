import { describe, expect, it } from 'vitest';

import shortenLabel from '../shorten-label.js';

describe.skip('shortenLabel', () => {
	describe('zero', () => {
		it('the empty text is the empty label', () => {
			expect(shortenLabel('', 5)).toBe('');
		});
	});

	describe('one', () => {
		it('a text that fits is returned whole', () => {
			expect(shortenLabel('car', 18)).toBe('car');
		});
	});

	describe('many', () => {
		it('a text one longer than the cap is cut to the cap, the last character an ellipsis', () => {
			expect(shortenLabel('abcdef', 5)).toBe('abcd…');
		});

		it('a long text is cut to exactly the cap', () => {
			expect(shortenLabel('sum-of-squares-of-two', 14)).toBe('sum-of-square…');
		});
	});

	describe('boundary', () => {
		it('a text exactly the cap is returned whole', () => {
			expect(shortenLabel('abcde', 5)).toBe('abcde');
		});

		it('a cap of 1 turns any longer text into the ellipsis alone', () => {
			expect(shortenLabel('ab', 1)).toBe('…');
		});

		it('a newline becomes ␊', () => {
			expect(shortenLabel('a\nb', 18)).toBe('a␊b');
		});

		it('a tab becomes ␉', () => {
			expect(shortenLabel('a\tb', 18)).toBe('a␉b');
		});

		it('a carriage return is dropped, so CRLF is one ␊', () => {
			expect(shortenLabel('a\r\nb', 18)).toBe('a␊b');
		});

		it('the glyphs come before the cut, so the cut counts them', () => {
			expect(shortenLabel('ab\r\r\rcd', 4)).toBe('abcd');
		});

		it('other control characters are left as they are', () => {
			const text = `a\vb\fc${String.fromCodePoint(0x20_28)}d`;
			expect(shortenLabel(text, 18)).toBe(text);
		});

		it('a cut can split a surrogate pair: lengths are UTF-16 code units', () => {
			expect(shortenLabel('a😀b', 3)).toBe('a\uD83D…');
		});
	});

	describe('exception', () => {
		it('a cap of 0 throws a RangeError', () => {
			expect(() => shortenLabel('a', 0)).toThrow(RangeError);
		});

		it('a negative cap throws a RangeError', () => {
			expect(() => shortenLabel('a', -1)).toThrow(RangeError);
		});

		it('a fractional cap throws a RangeError', () => {
			expect(() => shortenLabel('a', 1.5)).toThrow(RangeError);
		});

		it('a NaN cap throws a RangeError', () => {
			expect(() => shortenLabel('a', Number.NaN)).toThrow(RangeError);
		});

		it('an infinite cap throws a RangeError', () => {
			expect(() => shortenLabel('a', Number.POSITIVE_INFINITY)).toThrow(
				RangeError,
			);
		});

		it('a bad cap throws even for the empty text', () => {
			expect(() => shortenLabel('', 0)).toThrow(RangeError);
		});
	});
});
