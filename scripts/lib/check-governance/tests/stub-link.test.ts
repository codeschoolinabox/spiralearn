import { describe, expect, it } from 'vitest';
import outlineDocuments from '../outline-documents.mjs';
import parseDocument from '../parse.mjs';
import findStubLink from '../stub-link.mjs';

function onlyDoc(content: string) {
	return outlineDocuments([parseDocument({ path: 'A.md', content })])[0];
}

function stubLinkOf(content: string, sectionIndex = 0) {
	const doc = onlyDoc(content);
	return findStubLink(doc, doc.sections[sectionIndex]);
}

describe('findStubLink', () => {
	describe('zero', () => {
		it('a section with an empty body is no stub', () => {
			expect(stubLinkOf('# A\n\n# B\n')).toBeNull();
		});

		it('a section whose body holds no link is no stub', () => {
			expect(stubLinkOf('# A\n\nMoved.\n')).toBeNull();
		});
	});

	describe('one', () => {
		it('a lone link line is a stub, its link returned', () => {
			expect(stubLinkOf('# A\n\n[the twins](./twins.md#value)\n')).toEqual(
				onlyDoc('# A\n\n[the twins](./twins.md#value)\n').blocks[1].links[0],
			);
		});

		it("returns the body's link with its target", () => {
			expect(
				stubLinkOf('# A\n\nMoved to the [x skill](../x/SKILL.md#y).\n')?.target,
			).toBe('../x/SKILL.md#y');
		});

		it('returns the link with its own line', () => {
			expect(
				stubLinkOf('# A\n\nMoved to the\n[x skill](../x/SKILL.md#y).\n')?.line,
			).toBe(4);
		});
	});

	describe('many', () => {
		it('two links in the body make no stub', () => {
			expect(stubLinkOf('# A\n\n[a](#x) or [b](#y)\n')).toBeNull();
		});

		it('two links in two body blocks make no stub', () => {
			expect(stubLinkOf('# A\n\n[a](#x)\n\n[b](#y)\n')).toBeNull();
		});

		it('other words in two body blocks are counted together', () => {
			expect(
				stubLinkOf('# A\n\nMoved to the\n\nnew home: [x](#y)\n'),
			).toBeNull();
		});

		it('five other words in a block before the link block make no stub', () => {
			expect(
				stubLinkOf('# A\n\nIt now lives in the\n\n[x](./x.md#y)\n'),
			).toBeNull();
		});

		it('a word in another block and a link make a stub', () => {
			expect(stubLinkOf('# A\n\nMoved.\n\n[x](./b.md#y)\n')?.target).toBe(
				'./b.md#y',
			);
		});

		it('a later section is read by its own lines only', () => {
			expect(
				stubLinkOf('# A\n\nSome plain words here.\n\n# B\n\n[x](./b.md)\n', 1)
					?.target,
			).toBe('./b.md');
		});

		it("an earlier section does not reach the next section's link", () => {
			expect(
				stubLinkOf('# A\n\nSome plain words here.\n\n# B\n\n[x](./b.md)\n', 0),
			).toBeNull();
		});
	});

	describe('boundaries', () => {
		it('"Moved to the" and a link is a stub', () => {
			expect(stubLinkOf('# A\n\nMoved to the [x](./x.md#y).\n')?.target).toBe(
				'./x.md#y',
			);
		});

		it('exactly four other words and a link is a stub', () => {
			expect(
				stubLinkOf('# A\n\nIt now lives in [x](./x.md#y).\n')?.target,
			).toBe('./x.md#y');
		});

		it('five other words and a link is no stub', () => {
			expect(
				stubLinkOf('# A\n\nIt now lives in the [x](./x.md#y).\n'),
			).toBeNull();
		});

		it('a "See X for Y" section of many words is no stub', () => {
			expect(
				stubLinkOf('# A\n\nSee [x](./x.md#y) for the rules of the gate.\n'),
			).toBeNull();
		});

		it('a link text of six words does not count against the four', () => {
			expect(
				stubLinkOf('# A\n\nMoved to [the twin doc value of phase](./t.md#v).\n')
					?.target,
			).toBe('./t.md#v');
		});

		it('a section with a child section is no stub', () => {
			expect(stubLinkOf('# A\n\n[x](./x.md)\n\n## B\n')).toBeNull();
		});

		it('a last child section with a link body is a stub', () => {
			expect(stubLinkOf('# A\n\n## B\n\n[x](./x.md)\n', 1)?.target).toBe(
				'./x.md',
			);
		});

		it('a section followed by a sibling is bounded by it', () => {
			expect(
				stubLinkOf('## A\n\n[x](./x.md)\n\n## B\n\nMore words of B here.\n')
					?.target,
			).toBe('./x.md');
		});
	});

	describe('reading the text', () => {
		it('a heading right after the body is not part of it', () => {
			expect(
				stubLinkOf('# A\n\nIt now lives in [x](./x.md#y).\n\n# B\n')?.target,
			).toBe('./x.md#y');
		});

		it('the words of a code span count as other words', () => {
			expect(
				stubLinkOf('# A\n\nMoved to `the old home of it` [x](./x.md).\n'),
			).toBeNull();
		});
	});

	describe('interfaces', () => {
		it('a link of any status counts as the one link', () => {
			expect(
				stubLinkOf('# A\n\nSee [the site](https://example.com/x).\n')?.target,
			).toBe('https://example.com/x');
		});

		it('a link inside a code span is no link', () => {
			expect(stubLinkOf('# A\n\n`[x](./x.md)`\n')).toBeNull();
		});
	});
});
