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
		it('no documents give no outlined document', () => {
			expect(outlineDocuments([])).toEqual([]);
		});

		it('an empty document has no section and no block', () => {
			expect(onlyDoc('')).toEqual({ path: 'A.md', sections: [], blocks: [] });
		});
	});

	describe('one', () => {
		it('one paragraph is one block of kind para', () => {
			expect(onlyDoc('plain words\n').blocks[0]).toMatchObject({
				kind: 'para',
				text: 'plain words',
				starts: [{ line: 1, offset: 0 }],
			});
		});

		it('one heading is one section running past the last line', () => {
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
			it('a parent section runs past its child, its own text stops at the child', () => {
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

			it("a parent section's prose holds its child's text", () => {
				expect(onlyDoc('# A\n\n## B\n\nb text\n').sections[0].prose).toBe(
					'# a ## b b text',
				);
			});

			it("a section's prose joins its blocks' texts, then normalizes", () => {
				expect(onlyDoc('# A\n\nx\n\n***\n\ny\n').sections[0].prose).toBe(
					'# a x y',
				);
			});

			it("a parent section's own prose stops at its first child", () => {
				expect(
					onlyDoc('# A\n\na text\n\n## B\n\nb text\n').sections[0].ownProse,
				).toBe('# a a text');
			});

			it('a level counts only the # run opening the heading line', () => {
				expect(onlyDoc('# C#\n').sections[0].level).toBe(1);
			});

			it("a block above a section's heading is not in its prose", () => {
				expect(onlyDoc('intro\n\n# A\n').sections[0].prose).toBe('# a');
			});

			it('a repeated heading gains a counted slug', () => {
				expect(
					onlyDoc('## Data flow\n\n## Data flow\n').sections.map(
						(section) => section.slug,
					),
				).toEqual(['data-flow', 'data-flow-1']);
			});
		});

		describe('blocks', () => {
			it('each block has its kind: heading, row, item or para', () => {
				expect(
					onlyDoc(
						'# H\n\n| a | b |\n\n- an item\n\n1. ordered\n\nplain\n',
					).blocks.map((block) => block.kind),
				).toEqual(['heading', 'row', 'item', 'item', 'para']);
			});

			it('a quoted line reads as prose and a lone > line ends its paragraph', () => {
				expect(
					onlyDoc('> a\n> b\n>\n> c\n').blocks.map((block) => block.text),
				).toEqual(['a b', 'c']);
			});

			it.each([['* x'], ['+ x']])('%j opens an item', (line) => {
				expect(onlyDoc(`${line}\n`).blocks[0].kind).toBe('item');
			});

			it('a nested quote reads as prose', () => {
				expect(onlyDoc('> > x\n').blocks[0].text).toBe('x');
			});

			it('a list item inside a quote is an item', () => {
				expect(onlyDoc('> - x\n').blocks[0].kind).toBe('item');
			});

			it('a > after other text on its line stays in the text', () => {
				expect(onlyDoc('a> b\n').blocks[0].text).toBe('a> b');
			});

			it('a row that does not close with | is still a row', () => {
				expect(onlyDoc('| a | b\n').blocks[0].kind).toBe('row');
			});

			it('a - inside a line, not opening it, leaves a para', () => {
				expect(onlyDoc('a - b\n').blocks[0].kind).toBe('para');
			});

			it('several digits and a . open an item', () => {
				expect(onlyDoc('10. ten\n').blocks[0].kind).toBe('item');
			});

			it("a - at the text's end opens an item", () => {
				expect(onlyDoc('-\n').blocks[0].kind).toBe('item');
			});

			it('a line opening with # that the parse lists as no heading is a para', () => {
				expect(onlyDoc('#hashtag\n').blocks[0].kind).toBe('para');
			});

			it('digits and a . with no space, tab or end after them open no item', () => {
				expect(onlyDoc('3.14 is pi\n').blocks[0].kind).toBe('para');
			});

			it('a digit and a ) open no item', () => {
				expect(onlyDoc('1) x\n').blocks[0].kind).toBe('para');
			});

			it('a - and a tab open an item', () => {
				expect(onlyDoc('-\tx\n').blocks[0].kind).toBe('item');
			});

			it('spaces before a quote marker are blanked with it', () => {
				expect(onlyDoc('  > x\n').blocks[0].text).toBe('x');
			});

			it('a quote marker blanks at most one space after it', () => {
				expect(onlyDoc('>  > x\n').blocks[0].text).toBe('> x');
			});

			it('a block below a child heading sits in the child section', () => {
				expect(onlyDoc('# A\n\n## B\n\nb text\n').blocks[2].sectionIndex).toBe(
					1,
				);
			});

			it('a heading block sits in its own section', () => {
				expect(onlyDoc('# A\n\n## B\n').blocks[1].sectionIndex).toBe(1);
			});

			it('a block above the first heading sits in no section', () => {
				expect(onlyDoc('intro\n\n# A\n').blocks[0].sectionIndex).toBeNull();
			});
		});

		describe('code spans', () => {
			it("a line that is only a code span is blanked within its block's text", () => {
				expect(onlyDoc('a\n`only`\nb\n').blocks[0].codeBlanked).toBe(
					`a${' '.repeat(8)}b`,
				);
			});

			it('a link inside a code span is not listed', () => {
				expect(onlyDoc('a `[x](#y)` b\n').blocks[0].links).toEqual([]);
			});

			it('a backtick pair split across two lines is no span, so the link between is listed', () => {
				expect(onlyDoc('a `[x](#y)\nz` b\n').blocks[0].links).toHaveLength(1);
			});

			it('a quoted span inside a code span is not read', () => {
				expect(onlyDoc('a `"in code here"` b\n').blocks[0].quotedSpans).toEqual(
					[],
				);
			});
		});

		describe('links', () => {
			it('a link wrapping two lines is one link, its text joined by a space', () => {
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

			it('a link on a later line carries that line', () => {
				expect(
					onlyDoc('first line\nthen [x](#y)\n').blocks[0].links[0].line,
				).toBe(2);
			});

			it("a link's text keeps its code span", () => {
				expect(
					onlyDoc('see [the `x` skill](#y)\n').blocks[0].links[0].text,
				).toBe('the `x` skill');
			});

			it('each link of two is listed, left to right', () => {
				expect(
					onlyDoc('[a](#a) and [b](#b)\n').blocks[0].links.map(
						(link) => link.target,
					),
				).toEqual(['#a', '#b']);
			});

			it("a link's target keeps its code span", () => {
				expect(onlyDoc('[x](`B.md`)\n').blocks[0].links[0].target).toBe(
					'`B.md`',
				);
			});

			it('a ] before the ]( ends no link text, so no link is listed', () => {
				expect(onlyDoc('[a]b](c)\n').blocks[0].links).toEqual([]);
			});
		});

		describe('quoted spans', () => {
			it('a quoted span carries its text, offsets, line and word count', () => {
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

			it('each quoted span of two is listed, left to right, the scan resuming after each', () => {
				expect(
					onlyDoc('a "b" c "d" e\n').blocks[0].quotedSpans.map(
						(span) => span.text,
					),
				).toEqual(['b', 'd']);
			});

			it('a quoted span on a later line carries that line', () => {
				expect(
					onlyDoc('first line\nthen "a quoted span"\n').blocks[0].quotedSpans[0]
						.line,
				).toBe(2);
			});

			it("a quoted span's word count leaves out a word of punctuation alone", () => {
				expect(
					onlyDoc('"one — two three four"\n').blocks[0].quotedSpans[0].words,
				).toBe(4);
			});

			it("a quoted span's text keeps its code span", () => {
				expect(
					onlyDoc('"run `npm test` here now"\n').blocks[0].quotedSpans[0].text,
				).toBe('run `npm test` here now');
			});

			it('fragments drop every edge mark the rule lists', () => {
				expect(
					onlyDoc('"x y; … z w: … p q! … r s? … t u— … v w– … m n-"\n')
						.blocks[0].quotedSpans[0].fragments,
				).toEqual(['x y', 'z w', 'p q', 'r s', 't u', 'v w', 'm n']);
			});

			it('fragments split at an ellipsis, normalized, edge punctuation dropped', () => {
				expect(
					onlyDoc('"First part, … the last part here."\n').blocks[0]
						.quotedSpans[0].fragments,
				).toEqual(['first part', 'the last part here']);
			});

			it('three dots split fragments like an ellipsis', () => {
				expect(
					onlyDoc('"one two ... three four"\n').blocks[0].quotedSpans[0]
						.fragments,
				).toEqual(['one two', 'three four']);
			});

			it('an empty quoted span is listed', () => {
				expect(
					onlyDoc('a "" b\n').blocks[0].quotedSpans.map((span) => span.text),
				).toEqual(['']);
			});

			it('fragments are normalized before their edge marks are removed', () => {
				expect(
					onlyDoc('"one two three. ** … four"\n').blocks[0].quotedSpans[0]
						.fragments,
				).toEqual(['one two three', 'four']);
			});

			it('fragments drop an empty piece', () => {
				expect(
					onlyDoc('"… one two three four …"\n').blocks[0].quotedSpans[0]
						.fragments,
				).toEqual(['one two three four']);
			});

			it('fragments drop a run of edge marks, not only one', () => {
				expect(
					onlyDoc('"x y?! … ,; z w"\n').blocks[0].quotedSpans[0].fragments,
				).toEqual(['x y', 'z w']);
			});

			it("a block's unquoted prose blanks each quoted span, its marks included", () => {
				expect(
					onlyDoc('he said "the quoted words here" then\n').blocks[0]
						.unquotedProse,
				).toBe('he said then');
			});

			it("a block's unquoted prose puts a space where a quoted span stood between two words", () => {
				expect(onlyDoc('x"quoted"y\n').blocks[0].unquotedProse).toBe('x y');
			});

			it("a block's unquoted prose blanks each of two quoted spans", () => {
				expect(onlyDoc('a "b" c "d" e\n').blocks[0].unquotedProse).toBe(
					'a c e',
				);
			});

			it("a block's prose is its normalized text", () => {
				expect(onlyDoc('The **Rule** [holds](#x)\n').blocks[0].prose).toBe(
					'the rule holds',
				);
			});
		});
	});

	describe('boundaries — resolution', () => {
		it.each([['https://x.org/a'], ['mailto:a@b.org'], ['/route'], ['a b.md']])(
			'%j is external',
			(target) => {
				expect(resolutionOf({ 'A.md': `[x](${target})\n` })).toEqual({
					status: 'external',
					path: null,
					fragment: null,
					sectionIndex: null,
				});
			},
		);

		it('a scheme holding a + is external', () => {
			expect(resolutionOf({ 'A.md': '[x](git+ssh://h/r)\n' })?.status).toBe(
				'external',
			);
		});

		it('a scheme must open with a letter, so a digit first leaves a path', () => {
			expect(resolutionOf({ 'A.md': '[x](1x:y)\n' })?.status).toBe(
				'out-of-corpus',
			);
		});

		it('a tab in a target is not a space, so it stays a path', () => {
			expect(resolutionOf({ 'A.md': '[x](a\tb.md)\n' })?.status).toBe(
				'out-of-corpus',
			);
		});

		it('a target splits at its first #', () => {
			expect(
				resolutionOf({ 'A.md': '[x](B.md#a#b)\n', 'B.md': '# B\n' }),
			).toEqual({
				status: 'dead-fragment',
				path: 'B.md',
				fragment: 'a#b',
				sectionIndex: null,
			});
		});

		it('a : after a target that opens with no scheme leaves it a path', () => {
			expect(resolutionOf({ 'A.md': '[x](./a:b.md)\n' })?.status).toBe(
				'out-of-corpus',
			);
		});

		it('a same-document fragment lands on its section', () => {
			expect(resolutionOf({ 'A.md': '[x](#b)\n\n# A\n\n## B\n' })).toEqual({
				status: 'section',
				path: 'A.md',
				fragment: 'b',
				sectionIndex: 1,
			});
		});

		it('a fragment is matched by slug, not by heading text', () => {
			expect(
				resolutionOf({ 'A.md': '[x](#phase-0)\n\n## Phase 0\n' })?.status,
			).toBe('section');
		});

		it('another document with no fragment is a file', () => {
			expect(
				resolutionOf({ 'A.md': '[x](./B.md)\n', 'B.md': '# B\n' }),
			).toEqual({
				status: 'file',
				path: 'B.md',
				fragment: null,
				sectionIndex: null,
			});
		});

		it('a target climbing out of a folder resolves from the linking document', () => {
			expect(
				resolutionOf(
					{ 'd/A.md': '[x](../B.md#b)\n', 'B.md': '# B\n' },
					'd/A.md',
				),
			).toMatchObject({ status: 'section', path: 'B.md', sectionIndex: 0 });
		});

		it('a path no document given has is out of the corpus', () => {
			expect(resolutionOf({ 'A.md': '[x](./missing.md#a)\n' })).toEqual({
				status: 'out-of-corpus',
				path: 'missing.md',
				fragment: 'a',
				sectionIndex: null,
			});
		});

		it('a fragment no heading slugs to is dead', () => {
			expect(
				resolutionOf({ 'A.md': '[x](B.md#nope)\n', 'B.md': '# B\n' })?.status,
			).toBe('dead-fragment');
		});

		it('an empty fragment is a dead fragment', () => {
			expect(resolutionOf({ 'A.md': '[x](B.md#)\n', 'B.md': '# B\n' })).toEqual(
				{
					status: 'dead-fragment',
					path: 'B.md',
					fragment: '',
					sectionIndex: null,
				},
			);
		});

		it('a fragment two section slugs share lands on the first of them', () => {
			expect(
				resolutionOf({ 'A.md': '[x](#a-1)\n\n## A 1\n\n## A\n\n## A\n' })
					?.sectionIndex,
			).toBe(0);
		});

		it('a trailing slash is removed from the path', () => {
			expect(resolutionOf({ 'A.md': '[x](d/)\n' })?.path).toBe('d');
		});
	});

	describe('interfaces', () => {
		it('documents come back in the order given', () => {
			expect(
				outline({ 'B.md': 'b\n', 'A.md': 'a\n' }).map(
					(outlined) => outlined.path,
				),
			).toEqual(['B.md', 'A.md']);
		});

		it('the parsed documents given are not changed', () => {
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
