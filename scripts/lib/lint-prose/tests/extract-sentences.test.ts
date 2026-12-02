import { describe, expect, it } from 'vitest';
import extractSentences from '../extract-sentences.mjs';

function texts(markdown: string): string[] {
	return extractSentences(markdown).map((sentence) => sentence.text);
}

describe('extractSentences', () => {
	describe('zero', () => {
		it.skip('the empty text has no sentence', () => {
			expect(extractSentences('')).toEqual([]);
		});

		it.skip('blank lines only have no sentence', () => {
			expect(extractSentences('\n\n  \n')).toEqual([]);
		});
	});

	describe('one', () => {
		it.skip('one sentence: its text, line and words', () => {
			expect(extractSentences('A run settles once.')).toEqual([
				{
					line: 1,
					text: 'A run settles once.',
					words: ['A', 'run', 'settles', 'once.'],
				},
			]);
		});

		it.skip('a passage with no end mark is one sentence', () => {
			expect(texts('no mark here')).toEqual(['no mark here']);
		});
	});

	describe('many', () => {
		it.skip('two sentences in one passage', () => {
			expect(texts('One here. Two there.')).toEqual([
				'One here.',
				'Two there.',
			]);
		});

		it.skip('a sentence wrapped over lines joins with one space, at its first line', () => {
			expect(extractSentences('First line\nand second.\n\nNext one.')).toEqual([
				{
					line: 1,
					text: 'First line and second.',
					words: ['First', 'line', 'and', 'second.'],
				},
				{ line: 4, text: 'Next one.', words: ['Next', 'one.'] },
			]);
		});

		it.skip('a sentence starting mid-line reports that line', () => {
			expect(
				extractSentences('Start here.\nMore. Then\nthis.').map((s) => s.line),
			).toEqual([1, 2, 2]);
		});

		it.skip('a blank line ends a passage, so no sentence crosses it', () => {
			expect(texts('no end\n\nnext passage')).toEqual([
				'no end',
				'next passage',
			]);
		});
	});

	describe('boundaries: what ends a sentence', () => {
		it.skip.each([
			['before a backtick', 'Done. `x` runs.', ['Done.', '`x` runs.']],
			['before (', 'Done. (Then) runs.', ['Done.', '(Then) runs.']],
			['before [', 'Done. [Link] runs.', ['Done.', '[Link] runs.']],
			['before a straight quote', 'Done. "Q" runs.', ['Done.', '"Q" runs.']],
			['before a curly quote', 'Done. “Q” runs.', ['Done.', '“Q” runs.']],
			['at ? and !', 'Is it? Yes! Fine.', ['Is it?', 'Yes!', 'Fine.']],
			[
				'a closing bracket after the mark stays',
				'Done (here.) Next.',
				['Done (here.)', 'Next.'],
			],
			[
				'before a straight single quote',
				"Done. 'Q' runs.",
				['Done.', "'Q' runs."],
			],
			[
				'before a curly single quote',
				'Done. ‘Q’ runs.',
				['Done.', '‘Q’ runs.'],
			],
			[
				'a closing ] after the mark stays',
				'See [x.] Next.',
				['See [x.]', 'Next.'],
			],
			[
				'a closing " after the mark stays',
				'He said "go." Next.',
				['He said "go."', 'Next.'],
			],
			[
				"a closing ' after the mark stays",
				"He said 'go.' Next.",
				["He said 'go.'", 'Next.'],
			],
			[
				'a closing ” after the mark stays',
				'He said “go.” Next.',
				['He said “go.”', 'Next.'],
			],
			[
				'a closing ’ after the mark stays',
				'He said ‘go.’ Next.',
				['He said ‘go.’', 'Next.'],
			],
			['after cf. inside a word', 'See Abcf. Next.', ['See Abcf.', 'Next.']],
		])('ends %s', (_name, markdown, expected) => {
			expect(texts(markdown)).toEqual(expected);
		});

		it.skip.each([
			['before a lowercase word', 'Done. then more.'],
			['before a digit', 'Done. 3 more.'],
			['before §', 'Done. § 2 more.'],
			['before a capital outside A–Z', 'Done. École more.'],
			['after e.g.', 'Use e.g. Alpha here.'],
			['after e.g. opening the text', 'e.g. Alpha here.'],
			['after i.e.', 'Use i.e. Alpha here.'],
			['after vs.', 'Use vs. Alpha here.'],
			['after cf.', 'Use (cf. Alpha) here.'],
			['after a § number', 'See § 0.2. Alpha here.'],
			['inside a code span', 'Run `a. B` now.'],
			['with no space after the mark', 'Read AGENTS.md now.'],
		])('does not end %s', (_name, markdown) => {
			expect(texts(markdown)).toHaveLength(1);
		});
	});

	describe('boundaries: markers dropped', () => {
		it.skip('emphasis markers go, so a bold lead-in ends its sentence', () => {
			expect(texts('**The guard.** A type edge.')).toEqual([
				'The guard.',
				'A type edge.',
			]);
		});

		it.skip('an _ between letters stays; one at a word edge goes', () => {
			expect(texts('snake_case is _fine_ here.')).toEqual([
				'snake_case is fine here.',
			]);
		});

		it.skip('a link reads as its text', () => {
			expect(texts('See [the skill](./a.md#x "T") now.')).toEqual([
				'See the skill now.',
			]);
		});

		it.skip('a code span keeps its backticks, emphasis and link inside it', () => {
			expect(texts('Run `**[a](b)**` now.')).toEqual(['Run `**[a](b)**` now.']);
		});

		it.skip('a double-backtick span holds a single backtick', () => {
			expect(texts('Run `` a`b `` now.')).toEqual(['Run `` a`b `` now.']);
		});

		it.skip('an unclosed backtick is plain text', () => {
			expect(texts('Done `x. Next one.')).toEqual(['Done `x.', 'Next one.']);
		});
	});

	describe('boundaries: passages', () => {
		it.skip('each list item is its own passage, its marker dropped', () => {
			expect(texts('- one item\n- two item\n  continued\n1. three')).toEqual([
				'one item',
				'two item continued',
				'three',
			]);
		});

		it.skip('a nested list item starts a new passage', () => {
			expect(texts('- parent\n  - child')).toEqual(['parent', 'child']);
		});

		it.skip('blockquote markers are dropped', () => {
			expect(texts('> Quoted one.\n> Quoted two.')).toEqual([
				'Quoted one.',
				'Quoted two.',
			]);
		});

		it.skip('a blank line between a lead-in and its list ends the passage', () => {
			expect(texts('The list:\n\n- item')).toEqual(['The list:', 'item']);
		});

		it.skip('every list marker starts a passage', () => {
			expect(texts('- a\n* b\n+ c\n1) d')).toEqual(['a', 'b', 'c', 'd']);
		});

		it.skip('a > line with nothing after it ends a blockquote passage', () => {
			expect(texts('> One\n>\n> two')).toEqual(['One', 'two']);
		});

		it.skip('a thematic break ends a passage', () => {
			expect(texts('one\n---\ntwo')).toEqual(['one', 'two']);
		});

		it.skip('lines are counted past frontmatter, in list and blockquote passages', () => {
			expect(
				extractSentences('---\na: b\n---\n- One.\n> Two.').map((s) => s.line),
			).toEqual([4, 5]);
		});
	});

	describe('interfaces: what holds no sentence', () => {
		it.skip.each([
			['a heading', '# Title\n## Sub'],
			['a table row', '| a | b |\n| - | - |'],
			['a fence and its contents', '```js\nconst a = 1. B;\n```'],
			['a tilde fence', '~~~\nText. More.\n~~~'],
			['an HTML comment', '<!-- a. B -->'],
			['a multi-line HTML comment', '<!--\nHidden. Text.\n-->'],
			['a ::: line', ':::note'],
			['frontmatter', '---\ndescription: Long. Text.\n---'],
			['a thematic break', '- - -'],
		])('%s', (_name, markdown) => {
			expect(extractSentences(markdown)).toEqual([]);
		});

		it.skip('a passage ends at a heading', () => {
			expect(texts('before\n# H\nafter')).toEqual(['before', 'after']);
		});

		it.skip('an unclosed fence hides everything after it', () => {
			expect(texts('Shown.\n```\nHidden. Text.')).toEqual(['Shown.']);
		});

		it.skip('a \\r ending a line is dropped', () => {
			expect(texts('One\r\ntwo.\r\n')).toEqual(['One two.']);
		});
	});

	describe('words', () => {
		it.skip('a dash alone is no word', () => {
			expect(extractSentences('A — b.')[0].words).toEqual(['A', 'b.']);
		});

		it.skip('a code span with characters joined to it is one word', () => {
			expect(extractSentences('Run `a b`, then x`y z` now.')[0].words).toEqual([
				'Run',
				'`a b`,',
				'then',
				'x`y z`',
				'now.',
			]);
		});

		it.skip('a token of digits is a word; punctuation alone is not', () => {
			expect(extractSentences('In 2026 , done.')[0].words).toEqual([
				'In',
				'2026',
				'done.',
			]);
		});
	});
});
