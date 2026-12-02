import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import judgeSentences from '../judge-sentences.mjs';

const SENTENCE = fc
	.tuple(fc.integer({ min: 1, max: 500 }), fc.integer({ min: 0, max: 80 }))
	.map(([line, count]) => {
		const words = Array.from({ length: count }, (_, i) => `w${i}`);
		return { line, text: words.join(' '), words };
	});

describe('judgeSentences', () => {
	it.skip('a finding for each sentence over 30 words, its level by 45', () => {
		fc.assert(
			fc.property(fc.array(SENTENCE, { maxLength: 10 }), (sentences) => {
				const found = judgeSentences('a.md', sentences);
				const long = sentences.filter((s) => s.words.length > 30);
				expect(found.map((f) => [f.line, f.words, f.level])).toEqual(
					long.map((s) => [
						s.line,
						s.words.length,
						s.words.length > 45 ? 'block' : 'warn',
					]),
				);
			}),
		);
	});

	it.skip('the opening is the first eight words', () => {
		fc.assert(
			fc.property(SENTENCE, (sentence) => {
				for (const finding of judgeSentences('a.md', [sentence])) {
					expect(finding.opening).toBe(sentence.words.slice(0, 8).join(' '));
				}
			}),
		);
	});
});
