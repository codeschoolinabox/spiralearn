import { describe, expect, it } from 'vitest';
import blankCodeSpans from '../blank-code-spans.mjs';

describe('blankCodeSpans', () => {
	describe('zero', () => {
		it('an empty line stays empty', () => {
			expect(blankCodeSpans('')).toBe('');
		});

		it('a line with no backtick is kept as it is', () => {
			expect(blankCodeSpans('plain [x](#y) "words"')).toBe(
				'plain [x](#y) "words"',
			);
		});
	});

	describe('one', () => {
		it('a single span becomes one space per character, the text around it kept', () => {
			expect(blankCodeSpans('see `npm run x` here')).toBe(
				'see' + ' '.repeat(13) + 'here',
			);
		});
	});

	describe('many', () => {
		it('each of two single spans is blanked', () => {
			expect(blankCodeSpans('`a` and `bc`')).toBe('    and     ');
		});

		it('a double span holding a backtick is blanked whole', () => {
			expect(blankCodeSpans('x ``a ` b`` y')).toBe('x           y');
		});

		it('double spans are blanked before single spans', () => {
			expect(blankCodeSpans('``a`` `b`')).toBe('         ');
		});

		it('each of two double spans is blanked', () => {
			expect(blankCodeSpans('``a`` ``b``')).toBe(' '.repeat(11));
		});
	});

	describe('boundaries', () => {
		it('an unpaired backtick is kept', () => {
			expect(blankCodeSpans('a ` b')).toBe('a ` b');
		});

		it('two adjacent backticks are an empty span, blanked', () => {
			expect(blankCodeSpans('a `` b')).toBe('a    b');
		});

		it('a line that is only a code span becomes spaces of its length', () => {
			expect(blankCodeSpans('`only`')).toBe('      ');
		});

		it('a double span opening on the first two of three backticks is blanked whole', () => {
			expect(blankCodeSpans('```a``')).toBe(' '.repeat(6));
		});

		it('a double span closing on the first two of three backticks leaves the third', () => {
			expect(blankCodeSpans('``a``` b')).toBe(' '.repeat(5) + '` b');
		});

		it('a double span holds at least one character, so five backticks are blanked whole', () => {
			expect(blankCodeSpans('`````')).toBe(' '.repeat(5));
		});

		it('a double span never closes across a carriage return, so only the empty single span at each end is blanked', () => {
			expect(blankCodeSpans('``a\rb``')).toBe('  a' + '\r' + 'b  ');
		});

		it('a double span never closes across U+2028, so only the empty single span at each end is blanked', () => {
			expect(blankCodeSpans('``a\u2028b``')).toBe('  a' + '\u2028' + 'b  ');
		});

		it('a double span never closes across U+2029, so only the empty single span at each end is blanked', () => {
			expect(blankCodeSpans('``a\u2029b``')).toBe('  a' + '\u2029' + 'b  ');
		});

		it('a single span closes across U+2028, blanked whole', () => {
			expect(blankCodeSpans('`a\u2028b`')).toBe(' '.repeat(5));
		});

		it('a third backtick after a pair is kept', () => {
			expect(blankCodeSpans('`a` `')).toBe('    `');
		});

		it('a link inside a span is blanked with it', () => {
			expect(blankCodeSpans('`[x](#y)` z')).toBe('          z');
		});

		it('a backslash before a backtick escapes nothing', () => {
			expect(blankCodeSpans('a \\` b `c')).toBe('a \\' + ' '.repeat(5) + 'c');
		});
	});
});
