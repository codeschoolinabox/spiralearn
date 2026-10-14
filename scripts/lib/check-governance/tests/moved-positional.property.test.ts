import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import listMovedPositional from '../moved-positional.mjs';
import outlineDocuments from '../outline-documents.mjs';
import parseDocument from '../parse.mjs';

function documentArbitrary() {
	return fc
		.array(
			fc.constantFrom(
				'# Top',
				'## Part',
				'## Part',
				'The form above names every field that the reader must fill in.',
				'The lookup below maps each key to the value it stands for.',
				'This section calls the gate unconditional for every change that lands.',
				'The rule in [§ Part](#part) holds for every change we make.',
				'Some lead words come first here. The three paragraphs above set out the rule.',
				'',
			),
			{ maxLength: 12 },
		)
		.map((lines) => `${lines.join('\n\n')}\n`);
}

describe.skip('listMovedPositional', () => {
	it('lists nothing when the working corpus equals its baseline', () => {
		fc.assert(
			fc.property(documentArbitrary(), documentArbitrary(), (first, second) => {
				const docs = outlineDocuments([
					parseDocument({ path: 'A.md', content: first }),
					parseDocument({ path: 'docs/B.md', content: second }),
				]);
				expect(listMovedPositional(docs, docs)).toEqual([]);
			}),
		);
	});

	it('lists a moved sentence holding any position word, from one document to another', () => {
		fc.assert(
			fc.property(
				fc
					.constantFrom(
						'above',
						'below',
						'this section',
						'this file',
						'this document',
						'this table',
						'this list',
						'this paragraph',
						'this step',
						'the following',
						'preceding',
						'the next section',
						'the next paragraph',
						'the previous section',
						'the previous paragraph',
						'two paragraphs',
						'three sections',
						'four bullets',
						'five items',
					)
					.map(
						(phrase) =>
							`The rule in ${phrase} binds every author who writes here now.`,
					),
				(sentence) => {
					expect(
						listMovedPositional(
							outlineDocuments([
								parseDocument({ path: 'A.md', content: '# A\n\nOther.\n' }),
								parseDocument({
									path: 'B.md',
									content: `# B\n\n${sentence}\n`,
								}),
							]),
							outlineDocuments([
								parseDocument({
									path: 'A.md',
									content: `# A\n\n${sentence}\n`,
								}),
								parseDocument({ path: 'B.md', content: '# B\n\nOther.\n' }),
							]),
						).length,
					).toBe(1);
				},
			),
		);
	});
});
