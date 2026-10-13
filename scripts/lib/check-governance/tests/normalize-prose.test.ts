import { describe, expect, it } from 'vitest';
import normalizeProse from '../normalize-prose.mjs';

describe('normalizeProse', () => {
	describe('zero', () => {
		it.skip('an empty text reads as empty', () => {
			expect(normalizeProse('')).toBe('');
		});

		it.skip('a text of whitespace reads as empty', () => {
			expect(normalizeProse(' \t\n ')).toBe('');
		});
	});

	describe('one', () => {
		it.skip('plain words read in lower case', () => {
			expect(normalizeProse('The Rule Holds')).toBe('the rule holds');
		});
	});

	describe('many', () => {
		it.skip('a link reads as its text', () => {
			expect(normalizeProse('see [§ Phase 0](./A.md#phase-0) now')).toBe(
				'see § phase 0 now',
			);
		});

		it.skip('each link of two reads as its text', () => {
			expect(normalizeProse('[a](#a) and [b c](./B.md)')).toBe('a and b c');
		});

		it.skip('asterisk emphasis is dropped', () => {
			expect(normalizeProse('the **source** phrase *here*')).toBe(
				'the source phrase here',
			);
		});

		it.skip('underscore emphasis opening and closing a word is dropped', () => {
			expect(normalizeProse('the _source_ phrase')).toBe('the source phrase');
		});

		it.skip('code-span markers are dropped and the span text kept', () => {
			expect(normalizeProse('run `npm test` first')).toBe('run npm test first');
		});

		it.skip('a run of spaces, tabs and line breaks reads as one space', () => {
			expect(normalizeProse('first part  \n\t of it')).toBe('first part of it');
		});
	});

	describe('boundaries', () => {
		it.skip('an underscore inside a word stays', () => {
			expect(normalizeProse('a snake_case name')).toBe('a snake_case name');
		});

		it.skip('an underscore run closing a word before a comma is dropped', () => {
			expect(normalizeProse('_it_, then')).toBe('it, then');
		});

		it.skip('an underscore run opening a word after a parenthesis is dropped', () => {
			expect(normalizeProse('(_it_)')).toBe('(it)');
		});

		it.skip('an underscore standing alone between spaces stays', () => {
			expect(normalizeProse('a _ b')).toBe('a _ b');
		});

		it.skip('a run of underscores standing alone between spaces stays whole', () => {
			expect(normalizeProse('a __ b')).toBe('a __ b');
		});

		it.skip('a whole run of underscores opening and closing a word is dropped', () => {
			expect(normalizeProse('a __init__ b')).toBe('a init b');
		});

		it.skip('a no-break space reads as a space', () => {
			expect(normalizeProse('a b')).toBe('a b');
		});

		it.skip('leading and trailing whitespace is trimmed', () => {
			expect(normalizeProse('  a  ')).toBe('a');
		});

		it.skip.each([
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

		it.skip('the leftmost bracket opens a link, its text running to the first closing bracket', () => {
			expect(normalizeProse('[a [b](c)')).toBe('a [b');
		});

		it.skip('links are read before markers are removed', () => {
			expect(normalizeProse('[a]`(b)')).toBe('[a](b)');
		});

		it.skip('a bracket that opens no link is kept', () => {
			expect(normalizeProse('[not a link] here')).toBe('[not a link] here');
		});
	});
});
