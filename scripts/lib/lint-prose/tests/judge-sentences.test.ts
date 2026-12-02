import { describe, expect, it } from 'vitest';
import judgeSentences from '../judge-sentences.mjs';

function sentenceOf(count: number, line = 1) {
	const words = Array.from({ length: count }, (_, i) => `w${i + 1}`);
	return { line, text: words.join(' '), words };
}

describe('judgeSentences', () => {
	describe('zero', () => {
		it.skip('no sentences, no findings', () => {
			expect(judgeSentences('a.md', [])).toEqual([]);
		});
	});

	describe('one', () => {
		it.skip('a 31-word sentence warns, with its opening of eight words', () => {
			expect(judgeSentences('a.md', [sentenceOf(31, 4)])).toEqual([
				{
					path: 'a.md',
					line: 4,
					words: 31,
					level: 'warn',
					opening: 'w1 w2 w3 w4 w5 w6 w7 w8',
				},
			]);
		});

		it.skip('a 46-word sentence blocks', () => {
			expect(judgeSentences('a.md', [sentenceOf(46)])[0].level).toBe('block');
		});
	});

	describe('many', () => {
		it.skip('only the long sentences are findings, in order', () => {
			const found = judgeSentences('d/b.md', [
				sentenceOf(50, 1),
				sentenceOf(5, 2),
				sentenceOf(35, 3),
			]);
			expect(found.map((f) => [f.path, f.line, f.level])).toEqual([
				['d/b.md', 1, 'block'],
				['d/b.md', 3, 'warn'],
			]);
		});
	});

	describe('boundaries', () => {
		it.skip.each([
			[30, undefined],
			[31, 'warn'],
			[45, 'warn'],
			[46, 'block'],
		])('%i words → %s', (count, level) => {
			expect(judgeSentences('a.md', [sentenceOf(count)])[0]?.level).toBe(level);
		});

		it.skip('the word count is the words list, not the text', () => {
			const sentence = { line: 1, text: 'one', words: sentenceOf(40).words };
			expect(judgeSentences('a.md', [sentence])[0].words).toBe(40);
		});
	});
});
