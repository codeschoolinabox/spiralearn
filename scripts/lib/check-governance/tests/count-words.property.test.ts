import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import countWords from '../count-words.mjs';

describe('countWords', () => {
	it.skip('counts each word of letters joined by single spaces', () => {
		fc.assert(
			fc.property(
				fc.array(fc.stringMatching(/^[a-z]{1,6}$/), { maxLength: 10 }),
				(words) => {
					expect(countWords(words.join(' '))).toBe(words.length);
				},
			),
		);
	});

	it.skip('does not count a word of punctuation added between them', () => {
		fc.assert(
			fc.property(
				fc.array(fc.stringMatching(/^[a-z]{1,6}$/), { maxLength: 10 }),
				fc.constantFrom('—', '…', '|', '-', ':'),
				(words, mark) => {
					expect(countWords([...words, mark].join(' '))).toBe(words.length);
				},
			),
		);
	});
});
