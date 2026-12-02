import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import extractSentences from '../extract-sentences.mjs';

// WHY three letters or more: `vs.` and `cf.` closing a sentence would join it
// to the next, by the rule under test.
const WORD = fc.stringMatching(/^[a-z]{3,8}$/);
const SENTENCE = fc
	.tuple(
		fc.stringMatching(/^[A-Z][a-z]{0,7}$/),
		fc.array(WORD, { maxLength: 12 }),
	)
	.map(([first, rest]) => `${[first, ...rest].join(' ')}.`);
const MARKDOWN = fc.string({
	unit: fc.constantFrom(
		'A',
		'b',
		'1',
		' ',
		'\n',
		'\r',
		'.',
		'?',
		'!',
		'`',
		'*',
		'_',
		'-',
		'#',
		'>',
		'|',
		'[',
		']',
		'(',
		')',
		'"',
		'§',
		':',
		'~',
		'<',
	),
	maxLength: 200,
});

describe('extractSentences', () => {
	it.skip('plain sentences joined by spaces come back one each, unchanged', () => {
		fc.assert(
			fc.property(
				fc.array(SENTENCE, { minLength: 1, maxLength: 6 }),
				(sentences) => {
					expect(
						extractSentences(sentences.join(' ')).map((s) => s.text),
					).toEqual(sentences);
				},
			),
		);
	});

	it.skip('a reflow — any line breaks in place of spaces — keeps every text', () => {
		fc.assert(
			fc.property(
				fc.array(SENTENCE, { minLength: 1, maxLength: 6 }),
				fc.array(fc.boolean(), { maxLength: 80 }),
				(sentences, breaks) => {
					const flat = sentences.join(' ');
					let index = 0;
					const wrapped = flat.replace(/ /g, () =>
						breaks[index++] ? '\n' : ' ',
					);
					expect(extractSentences(wrapped).map((s) => s.text)).toEqual(
						extractSentences(flat).map((s) => s.text),
					);
				},
			),
		);
	});

	it.skip('words are the space-split tokens of a plain sentence', () => {
		fc.assert(
			fc.property(SENTENCE, (sentence) => {
				expect(extractSentences(sentence)[0].words).toEqual(
					sentence.split(' '),
				);
			}),
		);
	});

	it.skip('no sentence is empty, and each line is within the text', () => {
		fc.assert(
			fc.property(MARKDOWN, (text) => {
				const lineCount = text.split('\n').length;
				for (const sentence of extractSentences(text)) {
					expect(sentence.text.trim()).not.toBe('');
					expect(sentence.line).toBeGreaterThanOrEqual(1);
					expect(sentence.line).toBeLessThanOrEqual(lineCount);
				}
			}),
		);
	});
});
