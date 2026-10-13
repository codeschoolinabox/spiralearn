import { describe, expect, it } from 'vitest';
import countWords from '../count-words.mjs';

describe('countWords', () => {
	describe('zero', () => {
		it('an empty text has no word', () => {
			expect(countWords('')).toBe(0);
		});

		it('a text of punctuation alone has no word', () => {
			expect(countWords('— … |')).toBe(0);
		});
	});

	describe('one', () => {
		it('one word counts one', () => {
			expect(countWords('rule')).toBe(1);
		});
	});

	describe('many', () => {
		it('words joined by a dash count, the dash not', () => {
			expect(countWords('one two — three')).toBe(3);
		});

		it('a link counts the words of its text', () => {
			expect(countWords('see [two words](#x)')).toBe(3);
		});

		it('a line break, a tab and a run of spaces separate words like one space', () => {
			expect(countWords('a\nb\tc   d')).toBe(4);
		});
	});

	describe('boundaries', () => {
		it('a snake_case name is one word', () => {
			expect(countWords('a snake_case name')).toBe(3);
		});

		it('a number with a dot is one word', () => {
			expect(countWords('step 0.2')).toBe(2);
		});

		it('a link whose text is punctuation alone makes no word', () => {
			expect(countWords('[—](#x)')).toBe(0);
		});

		it('emphasis markers make no word', () => {
			expect(countWords('** x **')).toBe(1);
		});

		it('a letter outside ASCII counts', () => {
			expect(countWords('é ü')).toBe(2);
		});

		it('a digit outside ASCII counts', () => {
			expect(countWords('\u0663 \u00bd')).toBe(2);
		});

		it('a zero-width space alone makes no word', () => {
			expect(countWords('a \u200b b')).toBe(2);
		});
	});
});
