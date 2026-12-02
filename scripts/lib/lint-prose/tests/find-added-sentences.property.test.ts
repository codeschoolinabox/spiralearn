import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import extractSentences from '../extract-sentences.mjs';
import findAddedSentences from '../find-added-sentences.mjs';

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
	maxLength: 300,
});

describe('findAddedSentences', () => {
	it.skip('a text against its own sentences adds nothing', () => {
		fc.assert(
			fc.property(MARKDOWN, (text) => {
				const existing = new Set(extractSentences(text).map((s) => s.text));
				expect(findAddedSentences(text, existing)).toEqual([]);
			}),
		);
	});

	it.skip('against an empty set, every sentence is added', () => {
		fc.assert(
			fc.property(MARKDOWN, (text) => {
				expect(findAddedSentences(text, new Set())).toEqual(
					extractSentences(text),
				);
			}),
		);
	});

	it.skip('what is added is the sentences whose text the set lacks', () => {
		fc.assert(
			fc.property(MARKDOWN, MARKDOWN, (text, existingTexts) => {
				const existing = new Set(
					extractSentences(existingTexts).map((s) => s.text),
				);
				expect(findAddedSentences(text, existing)).toEqual(
					extractSentences(text).filter((s) => !existing.has(s.text)),
				);
			}),
		);
	});
});
