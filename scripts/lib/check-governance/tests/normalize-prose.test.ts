import { describe, expect, it } from 'vitest';
import normalizeProse from '../normalize-prose.mjs';

describe('normalizeProse', () => {
	describe('zero', () => {
		it('an empty text reads as empty', () => {
			expect(normalizeProse('')).toBe('');
		});

		it('a text of whitespace reads as empty', () => {
			expect(normalizeProse(' \t\n ')).toBe('');
		});
	});

	describe('one', () => {
		it('plain words read in lower case', () => {
			expect(normalizeProse('The Rule Holds')).toBe('the rule holds');
		});
	});

	describe('many', () => {
		it('a link reads as its text', () => {
			expect(normalizeProse('see [§ Phase 0](./A.md#phase-0) now')).toBe(
				'see § phase 0 now',
			);
		});

		it('each link of two reads as its text', () => {
			expect(normalizeProse('[a](#a) and [b c](./B.md)')).toBe('a and b c');
		});

		it('asterisk emphasis is dropped', () => {
			expect(normalizeProse('the **source** phrase *here*')).toBe(
				'the source phrase here',
			);
		});

		it('underscore emphasis opening and closing a word is dropped', () => {
			expect(normalizeProse('the _source_ phrase')).toBe('the source phrase');
		});

		it('code-span markers are dropped and the span text kept', () => {
			expect(normalizeProse('run `npm test` first')).toBe('run npm test first');
		});

		it('a run of spaces, tabs and line breaks reads as one space', () => {
			expect(normalizeProse('first part  \n\t of it')).toBe('first part of it');
		});
	});

	describe('boundaries', () => {
		it('an underscore inside a word stays', () => {
			expect(normalizeProse('a snake_case name')).toBe('a snake_case name');
		});

		it('an underscore run closing a word before a comma is dropped', () => {
			expect(normalizeProse('_it_, then')).toBe('it, then');
		});

		it('an underscore run opening a word after a parenthesis is dropped', () => {
			expect(normalizeProse('(_it_)')).toBe('(it)');
		});

		it('an underscore standing alone between spaces stays', () => {
			expect(normalizeProse('a _ b')).toBe('a _ b');
		});

		it('a run of underscores standing alone between spaces stays whole', () => {
			expect(normalizeProse('a __ b')).toBe('a __ b');
		});

		it('a whole run of underscores opening and closing a word is dropped', () => {
			expect(normalizeProse('a __init__ b')).toBe('a init b');
		});

		it('a no-break space reads as a space', () => {
			expect(normalizeProse('a b')).toBe('a b');
		});

		it('leading and trailing whitespace is trimmed', () => {
			expect(normalizeProse('  a  ')).toBe('a');
		});

		it.each([
			['[_x_]', '[x]'],
			['"_x_"', '"x"'],
			["'_x_'", "'x'"],
			['_x_.', 'x.'],
			['_x_;', 'x;'],
			['_x_:', 'x:'],
			['_x_!', 'x!'],
			['_x_?', 'x?'],
			['_x_', 'x'],
			['a\t_x_\tb', 'a x b'],
		])(
			'underscore emphasis around %j is dropped beside its opener and closer',
			(text, expected) => {
				expect(normalizeProse(text)).toBe(expected);
			},
		);

		it('the leftmost bracket opens a link, its text running to the first closing bracket', () => {
			expect(normalizeProse('[a [b](c)')).toBe('a [b');
		});

		it('links are read before markers are removed', () => {
			expect(normalizeProse('[a]`(b)')).toBe('[a](b)');
		});

		it('a bracket that opens no link is kept', () => {
			expect(normalizeProse('[not a link] here')).toBe('[not a link] here');
		});

		it('a link text stops at the first closing bracket, so a bracket closed before no target stays', () => {
			expect(normalizeProse('[a] and [b](c)')).toBe('[a] and b');
		});

		it('a link whose text wraps across a line break reads as its text', () => {
			expect(normalizeProse('see [a\nb](c) now')).toBe('see a b now');
		});

		it('a carriage return and a line separator read as whitespace', () => {
			expect(normalizeProse('a\r\nb\u2028c')).toBe('a b c');
		});

		it('underscore emphasis opening a word after a line separator is dropped', () => {
			expect(normalizeProse('a\u2028_x_ b')).toBe('a x b');
		});

		it('a letter beyond ASCII reads in lower case', () => {
			expect(normalizeProse('\u00c0B')).toBe('\u00e0b');
		});
	});
});
