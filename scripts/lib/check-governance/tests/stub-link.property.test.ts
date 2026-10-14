import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import outlineDocuments from '../outline-documents.mjs';
import parseDocument from '../parse.mjs';
import findStubLink from '../stub-link.mjs';

function firstSectionStub(content: string) {
	const doc = outlineDocuments([parseDocument({ path: 'A.md', content })])[0];
	return findStubLink(doc, doc.sections[0]);
}

function wordsArbitrary(minLength: number, maxLength: number) {
	return fc
		.array(fc.constantFrom('moved', 'to', 'the', 'rules', 'now', 'here'), {
			minLength,
			maxLength,
		})
		.map((words) => words.join(' '));
}

describe.skip('findStubLink', () => {
	it('finds the link of a body of one link and at most four other words', () => {
		fc.assert(
			fc.property(
				wordsArbitrary(0, 4),
				wordsArbitrary(1, 8),
				(others, linkText) => {
					expect(
						firstSectionStub(`# A\n\n${others} [${linkText}](./b.md#c)\n`)
							?.target,
					).toBe('./b.md#c');
				},
			),
		);
	});

	it('finds no stub in a body of one link and five or more other words', () => {
		fc.assert(
			fc.property(wordsArbitrary(5, 9), (others) => {
				expect(firstSectionStub(`# A\n\n${others} [x](./b.md#c)\n`)).toBeNull();
			}),
		);
	});

	it('finds no stub in a section that gains a child section', () => {
		fc.assert(
			fc.property(wordsArbitrary(0, 4), (others) => {
				expect(
					firstSectionStub(`# A\n\n${others} [x](./b.md#c)\n\n## Child\n`),
				).toBeNull();
			}),
		);
	});
});
