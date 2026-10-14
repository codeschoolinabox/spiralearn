import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import outlineDocuments from '../outline-documents.mjs';
import parseDocument from '../parse.mjs';
import checkSelfLinks from '../self-link.mjs';

function selfLinkCountAfter(word: string) {
	return checkSelfLinks(
		outlineDocuments([
			parseDocument({
				path: 'A.md',
				content: `# A\n\n## Rules\n\nThe rule holds ${word} [§ Rules](#rules) today.\n`,
			}),
		]),
	).length;
}

describe('checkSelfLinks', () => {
	it('never reports a self-link after a word that cites nothing', () => {
		fc.assert(
			fc.property(
				fc.constantFrom(
					'the',
					'a',
					'this',
					'our',
					'whose',
					'and',
					'seen',
					'inside',
				),
				(word) => {
					expect(selfLinkCountAfter(word)).toBe(0);
				},
			),
		);
	});

	it('always reports a self-link after a citing word, in any case', () => {
		fc.assert(
			fc.property(
				fc
					.tuple(
						fc.constantFrom('see', 'per', 'in', 'from', 'as', 'cf.', 'under'),
						fc.boolean(),
					)
					.map(([word, upper]) => (upper ? word.toUpperCase() : word)),
				(word) => {
					expect(selfLinkCountAfter(word)).toBe(1);
				},
			),
		);
	});

	it('always reports a self-link after a citing word, each letter in either case', () => {
		fc.assert(
			fc.property(
				fc
					.tuple(
						fc.constantFrom('see', 'per', 'in', 'from', 'as', 'cf.', 'under'),
						fc.array(fc.boolean(), { minLength: 5, maxLength: 5 }),
					)
					.map(([word, uppers]) =>
						[...word]
							.map((letter, index) =>
								uppers[index] ? letter.toUpperCase() : letter,
							)
							.join(''),
					),
				(word) => {
					expect(selfLinkCountAfter(word)).toBe(1);
				},
			),
		);
	});
});
