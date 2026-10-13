import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import outlineDocuments from '../outline-documents.mjs';
import parseDocument from '../parse.mjs';

function documentArbitrary() {
	return fc
		.array(
			fc.constantFrom(
				'',
				'# Top',
				'## Child',
				'### Grandchild',
				'## Child',
				'plain words here',
				'see [a link](#child) now',
				'a [wrapped',
				'link](#top) end',
				'he said "a quoted phrase here" then',
				'a `code [x](#y) "q"` span',
				'a [the `x` y](#top) b',
				'a `split',
				'pair` here',
				'> quoted line',
				'>',
				'- an item',
				'| a | row |',
			),
			{ maxLength: 14 },
		)
		.map((lines) => `${lines.join('\n')}\n`);
}

function outlineOne(content: string) {
	return outlineDocuments([parseDocument({ path: 'A.md', content })])[0];
}

describe('outlineDocuments', () => {
	it.skip("keeps each block's code-blanked text as long as its text", () => {
		fc.assert(
			fc.property(documentArbitrary(), (content) => {
				expect(
					outlineOne(content).blocks.every(
						(block) => block.codeBlanked.length === block.text.length,
					),
				).toBe(true);
			}),
		);
	});

	it.skip("slices each link from its block's text, from its [ to its )", () => {
		fc.assert(
			fc.property(documentArbitrary(), (content) => {
				expect(
					outlineOne(content).blocks.every((block) =>
						block.links.every(
							(link) =>
								block.text[link.start] === '[' &&
								block.text[link.end - 1] === ')' &&
								block.text
									.slice(link.start, link.end)
									.includes(`](${link.target})`) &&
								block.text.slice(link.start + 1).startsWith(`${link.text}](`),
						),
					),
				).toBe(true);
			}),
		);
	});

	it.skip("slices each quoted span's text from between its marks", () => {
		fc.assert(
			fc.property(documentArbitrary(), (content) => {
				expect(
					outlineOne(content).blocks.every((block) =>
						block.quotedSpans.every(
							(span) =>
								span.text === block.text.slice(span.start + 1, span.end - 1),
						),
					),
				).toBe(true);
			}),
		);
	});

	it.skip('gives every section a line before its own end, and its own end no later than its end', () => {
		fc.assert(
			fc.property(documentArbitrary(), (content) => {
				expect(
					outlineOne(content).sections.every(
						(section) =>
							section.line < section.ownEnd && section.ownEnd <= section.end,
					),
				).toBe(true);
			}),
		);
	});

	it.skip("places each block's first line inside the section it names", () => {
		fc.assert(
			fc.property(documentArbitrary(), (content) => {
				const outlined = outlineOne(content);
				expect(
					outlined.blocks.every((block) => {
						const first = block.starts[0].line;
						const section =
							block.sectionIndex === null
								? null
								: outlined.sections[block.sectionIndex];
						return section === null
							? outlined.sections.every((other) => other.line > first)
							: section.line <= first && first < section.end;
					}),
				).toBe(true);
			}),
		);
	});

	it.skip('gives one section per heading the parse lists', () => {
		fc.assert(
			fc.property(documentArbitrary(), (content) => {
				expect(outlineOne(content).sections).toHaveLength(
					parseDocument({ path: 'A.md', content }).headings.length,
				);
			}),
		);
	});
});
