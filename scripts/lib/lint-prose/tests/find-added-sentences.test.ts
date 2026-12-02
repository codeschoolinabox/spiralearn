import { describe, expect, it } from 'vitest';
import extractSentences from '../extract-sentences.mjs';
import findAddedSentences from '../find-added-sentences.mjs';

function existingOf(...texts: string[]): Set<string> {
	return new Set(texts.flatMap((t) => extractSentences(t).map((s) => s.text)));
}

describe('findAddedSentences', () => {
	describe('zero', () => {
		it.skip('the empty text adds nothing', () => {
			expect(findAddedSentences('', new Set())).toEqual([]);
		});

		it.skip('an unchanged text adds nothing', () => {
			const text = 'Old one. Old two.';
			expect(findAddedSentences(text, existingOf(text))).toEqual([]);
		});
	});

	describe('one', () => {
		it.skip('with no existing sentence, every sentence is added', () => {
			expect(findAddedSentences('New one.', new Set())).toEqual(
				extractSentences('New one.'),
			);
		});

		it.skip('a new sentence beside an old one is the only one added', () => {
			expect(
				findAddedSentences('Old one. New one.', existingOf('Old one.')),
			).toEqual([{ line: 1, text: 'New one.', words: ['New', 'one.'] }]);
		});

		it.skip('an edited sentence is added', () => {
			expect(
				findAddedSentences('Old one changed.', existingOf('Old one.')).map(
					(s) => s.text,
				),
			).toEqual(['Old one changed.']);
		});
	});

	describe('many', () => {
		it.skip('a sentence moved from another file is not added', () => {
			expect(
				findAddedSentences('Moved here.', existingOf('Other. Moved here.')),
			).toEqual([]);
		});

		it.skip('a reflowed sentence is not added', () => {
			expect(
				findAddedSentences(
					'Old long\nsentence here.',
					existingOf('Old long sentence here.'),
				),
			).toEqual([]);
		});

		it.skip('a new sentence written twice is given back twice, in order', () => {
			expect(
				findAddedSentences('New. Old.\n\nNew.', existingOf('Old.')).map((s) => [
					s.line,
					s.text,
				]),
			).toEqual([
				[1, 'New.'],
				[3, 'New.'],
			]);
		});
	});

	describe('boundaries', () => {
		it.skip('a new neighbour that joins an old sentence makes the joined run added', () => {
			expect(
				findAddedSentences('Old one. then more.', existingOf('Old one.')).map(
					(s) => s.text,
				),
			).toEqual(['Old one. then more.']);
		});
	});
});
