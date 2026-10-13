import { describe, expect, it } from 'vitest';
import blankCodeSpans from '../blank-code-spans.mjs';

describe('blankCodeSpans', () => {
	describe('zero', () => {
		it.skip('an empty line stays empty', () => {
			expect(blankCodeSpans('')).toBe('');
		});

		it.skip('a line with no backtick is kept as it is', () => {
			expect(blankCodeSpans('plain [x](#y) "words"')).toBe(
				'plain [x](#y) "words"',
			);
		});
	});

	describe('one', () => {
		it.skip('a single span becomes one space per character, the text around it kept', () => {
			expect(blankCodeSpans('see `npm run x` here')).toBe(
				'see' + ' '.repeat(13) + 'here',
			);
		});
	});

	describe('many', () => {
		it.skip('each of two single spans is blanked', () => {
			expect(blankCodeSpans('`a` and `bc`')).toBe('    and     ');
		});

		it.skip('a double span holding a backtick is blanked whole', () => {
			expect(blankCodeSpans('x ``a ` b`` y')).toBe('x           y');
		});

		it.skip('double spans are blanked before single spans', () => {
			expect(blankCodeSpans('``a`` `b`')).toBe('         ');
		});
	});

	describe('boundaries', () => {
		it.skip('an unpaired backtick is kept', () => {
			expect(blankCodeSpans('a ` b')).toBe('a ` b');
		});

		it.skip('two adjacent backticks are an empty span, blanked', () => {
			expect(blankCodeSpans('a `` b')).toBe('a    b');
		});

		it.skip('a line that is only a code span becomes spaces of its length', () => {
			expect(blankCodeSpans('`only`')).toBe('      ');
		});

		it.skip('a double span opening on the first two of three backticks is blanked whole', () => {
			expect(blankCodeSpans('```a``')).toBe(' '.repeat(6));
		});

		it.skip('a double span closing on the first two of three backticks leaves the third', () => {
			expect(blankCodeSpans('``a``` b')).toBe(' '.repeat(5) + '` b');
		});

		it.skip('a third backtick after a pair is kept', () => {
			expect(blankCodeSpans('`a` `')).toBe('    `');
		});

		it.skip('a link inside a span is blanked with it', () => {
			expect(blankCodeSpans('`[x](#y)` z')).toBe('          z');
		});

		it.skip('a backslash before a backtick escapes nothing', () => {
			expect(blankCodeSpans('a \\` b `c')).toBe('a \\' + ' '.repeat(5) + 'c');
		});
	});
});
