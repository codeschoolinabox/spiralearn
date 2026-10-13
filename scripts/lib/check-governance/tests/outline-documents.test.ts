import { describe, expect, it } from 'vitest';
import outlineDocuments from '../outline-documents.mjs';
import parseDocument from '../parse.mjs';

function outline(files: Record<string, string>) {
	return outlineDocuments(
		Object.entries(files).map(([path, content]) =>
			parseDocument({ path, content }),
		),
	);
}

function onlyDoc(content: string) {
	return outline({ 'A.md': content })[0];
}

function resolutionOf(files: Record<string, string>, path = 'A.md') {
	const doc = outline(files).find((outlined) => outlined.path === path);
	return doc?.blocks.flatMap((block) => block.links)[0]?.resolution;
}

describe('outlineDocuments', () => {
	describe('zero', () => {
		it.skip('no documents give no outlined document', () => {
			expect(outlineDocuments([])).toEqual([]);
		});

		it.skip('an empty document has no section and no block', () => {
			expect(onlyDoc('')).toEqual({ path: 'A.md', sections: [], blocks: [] });
		});
	});

	describe('one', () => {
		it.skip('one paragraph is one block of kind para', () => {
			expect(onlyDoc('plain words\n').blocks[0]).toMatchObject({
				kind: 'para',
				text: 'plain words',
				starts: [{ line: 1, offset: 0 }],
			});
		});

		it.skip('one heading is one section running past the last line', () => {
			expect(onlyDoc('# A\n').sections[0]).toMatchObject({
				text: 'A',
				level: 1,
				line: 1,
				end: 3,
				ownEnd: 3,
				slug: 'a',
			});
		});
	});

	describe('many', () => {
		describe('sections', () => {
			it.skip('a parent section runs past its child, its own text stops at the child', () => {
				expect(
					onlyDoc('# A\n\n## B\n\nb text\n\n## C\n').sections.map((section) => [
						section.line,
						section.ownEnd,
						section.end,
					]),
				).toEqual([
					[1, 3, 9],
					[3, 7, 7],
					[7, 9, 9],
				]);
			});

			it.skip("a parent section's prose holds its child's text", () => {
				expect(onlyDoc('# A\n\n## B\n\nb text\n').sections[0].prose).toBe(
					'# a ## b b text',
				);
			});

			it.skip("a section's prose joins its blocks' texts, then normalizes", () => {
				expect(onlyDoc('# A\n\nx\n\n***\n\ny\n').sections[0].prose).toBe(
					'# a x y',
				);
			});

			it.skip("a parent section's own prose stops at its first child", () => {
				expect(
					onlyDoc('# A\n\na text\n\n## B\n\nb text\n').sections[0].ownProse,
				).toBe('# a a text');
			});

			it.skip('a repeated heading gains a counted slug', () => {
				expect(
					onlyDoc('## Data flow\n\n## Data flow\n').sections.map(
						(section) => section.slug,
					),
				).toEqual(['data-flow', 'data-flow-1']);
			});
		});

		describe('blocks', () => {
			it.skip('each block has its kind: heading, row, item or para', () => {
				expect(
					onlyDoc(
						'# H\n\n| a | b |\n\n- an item\n\n1. ordered\n\nplain\n',
					).blocks.map((block) => block.kind),
				).toEqual(['heading', 'row', 'item', 'item', 'para']);
			});

			it.skip('a quoted line reads as prose and a lone > line ends its paragraph', () => {
				expect(
					onlyDoc('> a\n> b\n>\n> c\n').blocks.map((block) => block.text),
				).toEqual(['a b', 'c']);
			});

			it.skip.each([['* x'], ['+ x']])('%j opens an item', (line) => {
				expect(onlyDoc(`${line}\n`).blocks[0].kind).toBe('item');
			});

			it.skip('a nested quote reads as prose', () => {
				expect(onlyDoc('> > x\n').blocks[0].text).toBe('x');
			});

			it.skip('a list item inside a quote is an item', () => {
				expect(onlyDoc('> - x\n').blocks[0].kind).toBe('item');
			});

			it.skip('a block below a child heading sits in the child section', () => {
				expect(onlyDoc('# A\n\n## B\n\nb text\n').blocks[2].sectionIndex).toBe(
					1,
				);
			});

			it.skip('a heading block sits in its own section', () => {
				expect(onlyDoc('# A\n\n## B\n').blocks[1].sectionIndex).toBe(1);
			});

			it.skip('a block above the first heading sits in no section', () => {
				expect(onlyDoc('intro\n\n# A\n').blocks[0].sectionIndex).toBeNull();
			});
		});

		describe('code spans', () => {
			it.skip("a line that is only a code span is blanked within its block's text", () => {
				expect(onlyDoc('a\n`only`\nb\n').blocks[0].codeBlanked).toBe(
					`a${' '.repeat(8)}b`,
				);
			});

			it.skip('a link inside a code span is not listed', () => {
				expect(onlyDoc('a `[x](#y)` b\n').blocks[0].links).toEqual([]);
			});

			it.skip('a backtick pair split across two lines is no span, so the link between is listed', () => {
				expect(onlyDoc('a `[x](#y)\nz` b\n').blocks[0].links).toHaveLength(1);
			});

			it.skip('a quoted span inside a code span is not read', () => {
				expect(onlyDoc('a `"in code here"` b\n').blocks[0].quotedSpans).toEqual(
					[],
				);
			});
		});

		describe('links', () => {
			it.skip('a link wrapping two lines is one link, its text joined by a space', () => {
				expect(
					onlyDoc('see [two\nwords](#x) here\n').blocks[0].links[0],
				).toMatchObject({
					text: 'two words',
					target: '#x',
					start: 4,
					end: 19,
					line: 1,
				});
			});

			it.skip('a link on a later line carries that line', () => {
				expect(
					onlyDoc('first line\nthen [x](#y)\n').blocks[0].links[0].line,
				).toBe(2);
			});

			it.skip("a link's text keeps its code span", () => {
				expect(
					onlyDoc('see [the `x` skill](#y)\n').blocks[0].links[0].text,
				).toBe('the `x` skill');
			});

			it.skip('each link of two is listed, left to right', () => {
				expect(
					onlyDoc('[a](#a) and [b](#b)\n').blocks[0].links.map(
						(link) => link.target,
					),
				).toEqual(['#a', '#b']);
			});
		});

		describe('quoted spans', () => {
			it.skip('a quoted span carries its text, offsets, line and word count', () => {
				expect(
					onlyDoc('he said "the quoted words here" then\n').blocks[0]
						.quotedSpans[0],
				).toMatchObject({
					text: 'the quoted words here',
					start: 8,
					end: 31,
					line: 1,
					words: 4,
				});
			});

			it.skip('each quoted span of two is listed, left to right, the scan resuming after each', () => {
				expect(
					onlyDoc('a "b" c "d" e\n').blocks[0].quotedSpans.map(
						(span) => span.text,
					),
				).toEqual(['b', 'd']);
			});

			it.skip('a quoted span on a later line carries that line', () => {
				expect(
					onlyDoc('first line\nthen "a quoted span"\n').blocks[0].quotedSpans[0]
						.line,
				).toBe(2);
			});

			it.skip("a quoted span's word count leaves out a word of punctuation alone", () => {
				expect(
					onlyDoc('"one — two three four"\n').blocks[0].quotedSpans[0].words,
				).toBe(4);
			});

			it.skip("a quoted span's text keeps its code span", () => {
				expect(
					onlyDoc('"run `npm test` here now"\n').blocks[0].quotedSpans[0].text,
				).toBe('run `npm test` here now');
			});

			it.skip('fragments drop every edge mark the rule lists', () => {
				expect(
					onlyDoc('"x y; … z w: … p q! … r s? … t u— … v w– … m n-"\n')
						.blocks[0].quotedSpans[0].fragments,
				).toEqual(['x y', 'z w', 'p q', 'r s', 't u', 'v w', 'm n']);
			});

			it.skip('fragments split at an ellipsis, normalized, edge punctuation dropped', () => {
				expect(
					onlyDoc('"First part, … the last part here."\n').blocks[0]
						.quotedSpans[0].fragments,
				).toEqual(['first part', 'the last part here']);
			});

			it.skip('three dots split fragments like an ellipsis', () => {
				expect(
					onlyDoc('"one two ... three four"\n').blocks[0].quotedSpans[0]
						.fragments,
				).toEqual(['one two', 'three four']);
			});

			it.skip("a block's unquoted prose blanks each quoted span, its marks included", () => {
				expect(
					onlyDoc('he said "the quoted words here" then\n').blocks[0]
						.unquotedProse,
				).toBe('he said then');
			});

			it.skip("a block's prose is its normalized text", () => {
				expect(onlyDoc('The **Rule** [holds](#x)\n').blocks[0].prose).toBe(
					'the rule holds',
				);
			});
		});
	});

	describe('boundaries — resolution', () => {
		it.skip.each([
			['https://x.org/a'],
			['mailto:a@b.org'],
			['/route'],
			['a b.md'],
		])('%j is external', (target) => {
			expect(resolutionOf({ 'A.md': `[x](${target})\n` })).toEqual({
				status: 'external',
				path: null,
				fragment: null,
				sectionIndex: null,
			});
		});

		it.skip('a same-document fragment lands on its section', () => {
			expect(resolutionOf({ 'A.md': '[x](#b)\n\n# A\n\n## B\n' })).toEqual({
				status: 'section',
				path: 'A.md',
				fragment: 'b',
				sectionIndex: 1,
			});
		});

		it.skip('a fragment is matched by slug, not by heading text', () => {
			expect(
				resolutionOf({ 'A.md': '[x](#phase-0)\n\n## Phase 0\n' })?.status,
			).toBe('section');
		});

		it.skip('another document with no fragment is a file', () => {
			expect(
				resolutionOf({ 'A.md': '[x](./B.md)\n', 'B.md': '# B\n' }),
			).toEqual({
				status: 'file',
				path: 'B.md',
				fragment: null,
				sectionIndex: null,
			});
		});

		it.skip('a target climbing out of a folder resolves from the linking document', () => {
			expect(
				resolutionOf(
					{ 'd/A.md': '[x](../B.md#b)\n', 'B.md': '# B\n' },
					'd/A.md',
				),
			).toMatchObject({ status: 'section', path: 'B.md', sectionIndex: 0 });
		});

		it.skip('a path no document given has is out of the corpus', () => {
			expect(resolutionOf({ 'A.md': '[x](./missing.md#a)\n' })).toEqual({
				status: 'out-of-corpus',
				path: 'missing.md',
				fragment: 'a',
				sectionIndex: null,
			});
		});

		it.skip('a fragment no heading slugs to is dead', () => {
			expect(
				resolutionOf({ 'A.md': '[x](B.md#nope)\n', 'B.md': '# B\n' })?.status,
			).toBe('dead-fragment');
		});

		it.skip('an empty fragment is a dead fragment', () => {
			expect(resolutionOf({ 'A.md': '[x](B.md#)\n', 'B.md': '# B\n' })).toEqual(
				{
					status: 'dead-fragment',
					path: 'B.md',
					fragment: '',
					sectionIndex: null,
				},
			);
		});

		it.skip('a fragment two section slugs share lands on the first of them', () => {
			expect(
				resolutionOf({ 'A.md': '[x](#a-1)\n\n## A 1\n\n## A\n\n## A\n' })
					?.sectionIndex,
			).toBe(0);
		});

		it.skip('a trailing slash is removed from the path', () => {
			expect(resolutionOf({ 'A.md': '[x](d/)\n' })?.path).toBe('d');
		});
	});

	describe('interfaces', () => {
		it.skip('documents come back in the order given', () => {
			expect(
				outline({ 'B.md': 'b\n', 'A.md': 'a\n' }).map(
					(outlined) => outlined.path,
				),
			).toEqual(['B.md', 'A.md']);
		});

		it.skip('the parsed documents given are not changed', () => {
			const parsed = [
				parseDocument({
					path: 'A.md',
					content: '> [x](#a) "q u o t e"\n# A\n',
				}),
			];
			const before = JSON.stringify(parsed);
			outlineDocuments(parsed);
			expect(JSON.stringify(parsed)).toBe(before);
		});
	});
});
