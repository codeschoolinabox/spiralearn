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

function linkedPairArbitrary() {
	const document = fc
		.array(
			fc.constantFrom(
				'',
				'# Top',
				'## Child',
				'## Child 1',
				'plain words',
				'[x](B.md#child)',
				'[x](B.md#child-1)',
				'[x](A.md#top)',
				'[x](#child)',
				'[x](#child-1)',
			),
			{ maxLength: 10 },
		)
		.map((lines) => `${lines.join('\n')}\n`);
	return fc.tuple(document, document);
}

function openingHashCount(line: string) {
	return line.length - line.replace(/^#+/, '').length;
}

function headingEnds(content: string) {
	const { lines, headings } = parseDocument({ path: 'A.md', content });
	const levels = headings.map((heading) =>
		openingHashCount(lines[heading.line - 1]),
	);
	return headings.map(
		(_heading, index) =>
			headings.find(
				(later, laterIndex) =>
					laterIndex > index && levels[laterIndex] <= levels[index],
			)?.line ?? lines.length + 1,
	);
}

function innermostHeadingIndex(content: string, line: number) {
	const ends = headingEnds(content);
	const holding = parseDocument({ path: 'A.md', content })
		.headings.map((heading, index) => ({
			index,
			line: heading.line,
			end: ends[index],
		}))
		.filter((section) => section.line <= line && section.end > line);
	return holding.length === 0 ? null : holding[holding.length - 1].index;
}

describe('outlineDocuments', () => {
	it("keeps each block's code-blanked text as long as its text", () => {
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

	it("slices each link from its block's text, from its [ to its )", () => {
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

	it("slices each quoted span's text from between its marks", () => {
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

	it('gives every section a line before its own end, and its own end no later than its end', () => {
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

	it("places each block's first line inside the section it names", () => {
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

	it('gives one section per heading the parse lists', () => {
		fc.assert(
			fc.property(documentArbitrary(), (content) => {
				expect(outlineOne(content).sections).toHaveLength(
					parseDocument({ path: 'A.md', content }).headings.length,
				);
			}),
		);
	});

	it('ends each section at the next heading with as many # or fewer, read from the parse', () => {
		fc.assert(
			fc.property(documentArbitrary(), (content) => {
				expect(
					outlineOne(content).sections.map((section) => section.end),
				).toEqual(headingEnds(content));
			}),
		);
	});

	it('places each block in the last section, read from the parse, that holds its first line', () => {
		fc.assert(
			fc.property(documentArbitrary(), (content) => {
				const { blocks } = outlineOne(content);
				expect(blocks.map((block) => block.sectionIndex)).toEqual(
					blocks.map((block) =>
						innermostHeadingIndex(content, block.starts[0].line),
					),
				);
			}),
		);
	});

	it('lands each section link on the first section of its target document whose slug is its fragment', () => {
		fc.assert(
			fc.property(linkedPairArbitrary(), ([contentA, contentB]) => {
				const outlined = outlineDocuments([
					parseDocument({ path: 'A.md', content: contentA }),
					parseDocument({ path: 'B.md', content: contentB }),
				]);
				const sectionLinks = outlined
					.flatMap((outlinedDoc) => outlinedDoc.blocks)
					.flatMap((block) => block.links)
					.filter((link) => link.resolution.status === 'section');
				expect(
					sectionLinks.map((link) => link.resolution.sectionIndex),
				).toEqual(
					sectionLinks.map((link) =>
						outlined
							.find((target) => target.path === link.resolution.path)
							?.sections.findIndex(
								(section) => section.slug === link.resolution.fragment,
							),
					),
				);
			}),
		);
	});
});
