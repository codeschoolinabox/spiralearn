import { describe, expect, it } from 'vitest';
import countWords from '../count-words.mjs';

describe('countWords', () => {
	describe('zero', () => {
		it.skip('an empty text has no word', () => {
			expect(countWords('')).toBe(0);
		});

		it.skip('a text of punctuation alone has no word', () => {
			expect(countWords('— … |')).toBe(0);
		});
	});

	describe('one', () => {
		it.skip('one word counts one', () => {
			expect(countWords('rule')).toBe(1);
		});
	});

	describe('many', () => {
		it.skip('words joined by a dash count, the dash not', () => {
			expect(countWords('one two — three')).toBe(3);
		});

		it.skip('a link counts the words of its text', () => {
			expect(countWords('see [two words](#x)')).toBe(3);
		});

		it.skip('a line break, a tab and a run of spaces separate words like one space', () => {
			expect(countWords('a\nb\tc   d')).toBe(4);
		});
	});

	describe('boundaries', () => {
		it.skip('a snake_case name is one word', () => {
			expect(countWords('a snake_case name')).toBe(3);
		});

		it.skip('a number with a dot is one word', () => {
			expect(countWords('step 0.2')).toBe(2);
		});

		it.skip('a link whose text is punctuation alone makes no word', () => {
			expect(countWords('[—](#x)')).toBe(0);
		});

		it.skip('emphasis markers make no word', () => {
			expect(countWords('** x **')).toBe(1);
		});

		it.skip('a letter outside ASCII counts', () => {
			expect(countWords('é ü')).toBe(2);
		});
	});
});
