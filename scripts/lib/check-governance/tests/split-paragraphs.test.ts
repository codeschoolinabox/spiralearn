import { describe, expect, it } from 'vitest';
import parseDocument from '../parse.mjs';
import splitParagraphs from '../split-paragraphs.mjs';

function doc(lines: string[]) {
	return parseDocument({ path: 'A.md', content: `${lines.join('\n')}\n` });
}

function texts(lines: string[]) {
	return splitParagraphs(doc(lines)).map((paragraph) => paragraph.text);
}

describe('splitParagraphs', () => {
	describe('zero', () => {
		it.skip('an empty document holds no paragraph', () => {
			expect(
				splitParagraphs(parseDocument({ path: 'A.md', content: '' })),
			).toEqual([]);
		});

		it.skip('a document of blank lines holds no paragraph', () => {
			expect(splitParagraphs(doc(['', '  ', '\t', ' \t ']))).toEqual([]);
		});
	});

	describe('one', () => {
		it.skip('one line is one paragraph, its text trimmed of spaces and tabs, starting at offset 0', () => {
			expect(splitParagraphs(doc([' \tSee § Phases. \t']))).toEqual([
				{ text: 'See § Phases.', starts: [{ line: 1, offset: 0 }] },
			]);
		});
	});

	describe('many', () => {
		it.skip('a wrapped paragraph reads as one, each line break with the whitespace around it one space', () => {
			expect(
				splitParagraphs(doc(['First line  ', '   second line', 'third'])),
			).toEqual([
				{
					text: 'First line second line third',
					starts: [
						{ line: 1, offset: 0 },
						{ line: 2, offset: 11 },
						{ line: 3, offset: 23 },
					],
				},
			]);
		});

		it.skip('a blank line ends a paragraph, and paragraphs come in document order', () => {
			expect(splitParagraphs(doc(['One', '', 'Two']))).toEqual([
				{ text: 'One', starts: [{ line: 1, offset: 0 }] },
				{ text: 'Two', starts: [{ line: 3, offset: 0 }] },
			]);
		});
	});

	describe('boundaries — what ends a paragraph', () => {
		it.skip('a line of only spaces and tabs ends a paragraph', () => {
			expect(texts(['One', ' \t ', 'Two'])).toEqual(['One', 'Two']);
		});

		it.skip('a code fence’s blanked lines end a paragraph', () => {
			expect(
				splitParagraphs(doc(['Before', '```', 'code', '```', 'After'])),
			).toEqual([
				{ text: 'Before', starts: [{ line: 1, offset: 0 }] },
				{ text: 'After', starts: [{ line: 5, offset: 0 }] },
			]);
		});

		it.skip('a heading line stands alone after a paragraph, its marker kept', () => {
			expect(texts(['See this', '## Next', 'More'])).toEqual([
				'See this',
				'## Next',
				'More',
			]);
		});

		it.skip('a heading line ends with itself', () => {
			expect(texts(['## Notes on § Phases', 'More prose.'])).toEqual([
				'## Notes on § Phases',
				'More prose.',
			]);
		});

		it.skip('a list item opens a new paragraph, its marker kept', () => {
			expect(texts(['- one', '- two'])).toEqual(['- one', '- two']);
		});

		it.skip('a star item and a plus item each open a new paragraph', () => {
			expect(texts(['Intro', '* a', '+ b'])).toEqual(['Intro', '* a', '+ b']);
		});

		it.skip('an ordered item opens a new paragraph', () => {
			expect(texts(['Intro text', '1. first', '12. twelfth'])).toEqual([
				'Intro text',
				'1. first',
				'12. twelfth',
			]);
		});

		it.skip('an indented list item opens a new paragraph', () => {
			expect(texts(['- one', '  - nested'])).toEqual(['- one', '- nested']);
		});

		it.skip('a marker followed by a tab opens a new paragraph', () => {
			expect(texts(['Intro', '-\tan item'])).toEqual(['Intro', '-\tan item']);
		});

		it.skip('a marker alone on its line opens a new paragraph', () => {
			expect(texts(['Intro', '-'])).toEqual(['Intro', '-']);
		});

		it.skip('an ordered marker followed by a tab, or alone, opens a new paragraph', () => {
			expect(texts(['Intro', '1.\tfirst', '2.'])).toEqual([
				'Intro',
				'1.\tfirst',
				'2.',
			]);
		});

		it.skip('a star marker followed by a tab opens a new paragraph', () => {
			expect(texts(['Intro', '*\tx'])).toEqual(['Intro', '*\tx']);
		});

		it.skip('each table row opens a new paragraph', () => {
			expect(texts(['See this', '| a | b |', '| c | d |'])).toEqual([
				'See this',
				'| a | b |',
				'| c | d |',
			]);
		});

		it.skip('an indented table row opens a new paragraph', () => {
			expect(texts(['See this', '  | a | b |'])).toEqual([
				'See this',
				'| a | b |',
			]);
		});
	});

	describe('boundaries — what continues a paragraph', () => {
		it.skip('a list item’s indented continuation line joins it', () => {
			expect(texts(['- one item', '  that wraps'])).toEqual([
				'- one item that wraps',
			]);
		});

		it.skip('a wrapped line opening with bold continues the paragraph', () => {
			expect(texts(['See the', '**bold** words'])).toEqual([
				'See the **bold** words',
			]);
		});

		it.skip('a wrapped line opening with a dotted number continues the paragraph', () => {
			expect(texts(['path A as §', '0.2 puts it'])).toEqual([
				'path A as § 0.2 puts it',
			]);
		});

		it.skip('a marker with no space after it continues the paragraph', () => {
			expect(texts(['Intro', '-no space', '1.5 more'])).toEqual([
				'Intro -no space 1.5 more',
			]);
		});

		it.skip('a quote marker opens no paragraph and stays in the text', () => {
			expect(texts(['> quoted § Phase', '> 0 continues'])).toEqual([
				'> quoted § Phase > 0 continues',
			]);
		});

		it.skip('a quote line after prose continues the paragraph', () => {
			expect(texts(['Prose', '> quoted'])).toEqual(['Prose > quoted']);
		});

		it.skip('carriage returns are text: CRLF lines are neither blank nor trimmed of them', () => {
			expect(texts(['One\r', '\r', 'Two\r'])).toEqual(['One\r \r Two\r']);
		});

		it.skip('a line holding only a no-break space is not blank and keeps it', () => {
			expect(texts(['One', ' ', 'Two'])).toEqual(['One   Two']);
		});
	});

	describe('interfaces', () => {
		it.skip('line numbers are 1-based and count the blank lines before', () => {
			expect(splitParagraphs(doc(['', '', 'Text']))).toEqual([
				{ text: 'Text', starts: [{ line: 3, offset: 0 }] },
			]);
		});

		it.skip('a line the parse does not list as a heading is no heading', () => {
			expect(texts(['See', '#tag here'])).toEqual(['See #tag here']);
		});

		it.skip('each later start is the offset just after its joining space', () => {
			expect(
				splitParagraphs(doc(['- a', '  bb', '  ccc'])).map(
					(paragraph) => paragraph.starts,
				),
			).toEqual([
				[
					{ line: 1, offset: 0 },
					{ line: 2, offset: 4 },
					{ line: 3, offset: 7 },
				],
			]);
		});
	});
});
