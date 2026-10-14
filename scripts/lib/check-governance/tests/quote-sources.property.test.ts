import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import outlineDocuments from '../outline-documents.mjs';
import parseDocument from '../parse.mjs';
import checkQuoteSources from '../quote-sources.mjs';

function outlineOne(content: string) {
	return outlineDocuments([parseDocument({ path: 'A.md', content })]);
}

function wordsArbitrary() {
	return fc
		.array(
			fc.constantFrom(
				'gate',
				'rule',
				'stands',
				'open',
				'night',
				'the',
				'every',
			),
			{ minLength: 4, maxLength: 8 },
		)
		.map((words) => words.join(' '));
}

describe.skip('checkQuoteSources', () => {
	it('raises nothing for a quote whose words stand in its cited section or a child of it', () => {
		fc.assert(
			fc.property(
				wordsArbitrary(),
				fc.constantFrom('', '### Detail\n\n'),
				(words, child) => {
					const docs = outlineOne(
						`# A\n\n## X\n\nIntro.\n\n${child}The ${words} today.\n\n## Y\n\n[§ X](#x)'s "${words}" holds.\n`,
					);
					expect(checkQuoteSources(docs, docs)).toEqual([]);
				},
			),
		);
	});

	it('raises no quote-orphaned when the working corpus equals its baseline', () => {
		fc.assert(
			fc.property(wordsArbitrary(), wordsArbitrary(), (quoted, prose) => {
				const docs = outlineOne(
					`# A\n\n## X\n\nThe ${prose} today.\n\n## Y\n\nHe said "${quoted}" once.\n`,
				);
				expect(checkQuoteSources(docs, docs)).toEqual([]);
			}),
		);
	});
});
