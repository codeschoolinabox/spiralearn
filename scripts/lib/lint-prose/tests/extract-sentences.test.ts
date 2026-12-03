import { describe, expect, it } from 'vitest';
import extractSentences from '../extract-sentences.mjs';

function texts(markdown: string): string[] {
	return extractSentences(markdown).map((sentence) => sentence.text);
}

describe('extractSentences', () => {
	describe('zero', () => {
		it('the empty text has no sentence', () => {
			expect(extractSentences('')).toEqual([]);
		});

		it('blank lines only have no sentence', () => {
			expect(extractSentences('\n\n  \n')).toEqual([]);
		});
	});

	describe('one', () => {
		it('one sentence: its text, line and words', () => {
			expect(extractSentences('A run settles once.')).toEqual([
				{
					line: 1,
					text: 'A run settles once.',
					words: ['A', 'run', 'settles', 'once.'],
				},
			]);
		});

		it('a passage with no end mark is one sentence', () => {
			expect(texts('no mark here')).toEqual(['no mark here']);
		});
	});

	describe('many', () => {
		it('two sentences in one passage', () => {
			expect(texts('One here. Two there.')).toEqual([
				'One here.',
				'Two there.',
			]);
		});

		it('a sentence wrapped over lines joins with one space, at its first line', () => {
			expect(extractSentences('First line\nand second.\n\nNext one.')).toEqual([
				{
					line: 1,
					text: 'First line and second.',
					words: ['First', 'line', 'and', 'second.'],
				},
				{ line: 4, text: 'Next one.', words: ['Next', 'one.'] },
			]);
		});

		it('a sentence starting mid-line reports that line', () => {
			expect(
				extractSentences('Start here.\nMore. Then\nthis.').map((s) => s.line),
			).toEqual([1, 2, 2]);
		});

		it('a blank line ends a passage, so no sentence crosses it', () => {
			expect(texts('no end\n\nnext passage')).toEqual([
				'no end',
				'next passage',
			]);
		});
	});

	describe('boundaries: what ends a sentence', () => {
		it.each([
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

		it.each([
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
		it('emphasis markers go, so a bold lead-in ends its sentence', () => {
			expect(texts('**The guard.** A type edge.')).toEqual([
				'The guard.',
				'A type edge.',
			]);
		});

		it('an _ between letters stays; one at a word edge goes', () => {
			expect(texts('snake_case is _fine_ here.')).toEqual([
				'snake_case is fine here.',
			]);
		});

		it('a link reads as its text', () => {
			expect(texts('See [the skill](./a.md#x "T") now.')).toEqual([
				'See the skill now.',
			]);
		});

		it('a code span keeps its backticks, emphasis and link inside it', () => {
			expect(texts('Run `**[a](b)**` now.')).toEqual(['Run `**[a](b)**` now.']);
		});

		it('a double-backtick span holds a single backtick', () => {
			expect(texts('Run `` a`b `` now.')).toEqual(['Run `` a`b `` now.']);
		});

		it('an unclosed backtick is plain text', () => {
			expect(texts('Done `x. Next one.')).toEqual(['Done `x.', 'Next one.']);
		});
	});

	describe('boundaries: passages', () => {
		it('each list item is its own passage, its marker dropped', () => {
			expect(texts('- one item\n- two item\n  continued\n1. three')).toEqual([
				'one item',
				'two item continued',
				'three',
			]);
		});

		it('a nested list item starts a new passage', () => {
			expect(texts('- parent\n  - child')).toEqual(['parent', 'child']);
		});

		it('blockquote markers are dropped', () => {
			expect(texts('> Quoted one.\n> Quoted two.')).toEqual([
				'Quoted one.',
				'Quoted two.',
			]);
		});

		it('a blank line between a lead-in and its list ends the passage', () => {
			expect(texts('The list:\n\n- item')).toEqual(['The list:', 'item']);
		});

		it('every list marker starts a passage', () => {
			expect(texts('- a\n* b\n+ c\n1) d')).toEqual(['a', 'b', 'c', 'd']);
		});

		it('a > line with nothing after it ends a blockquote passage', () => {
			expect(texts('> One\n>\n> two')).toEqual(['One', 'two']);
		});

		it('a thematic break ends a passage', () => {
			expect(texts('one\n---\ntwo')).toEqual(['one', 'two']);
		});

		it('lines are counted past frontmatter, in list and blockquote passages', () => {
			expect(
				extractSentences('---\na: b\n---\n- One.\n> Two.').map((s) => s.line),
			).toEqual([4, 5]);
		});
	});

	describe('interfaces: what holds no sentence', () => {
		it.each([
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

		it('a passage ends at a heading', () => {
			expect(texts('before\n# H\nafter')).toEqual(['before', 'after']);
		});

		it('an unclosed fence hides everything after it', () => {
			expect(texts('Shown.\n```\nHidden. Text.')).toEqual(['Shown.']);
		});

		it('a \\r ending a line is dropped', () => {
			expect(texts('One\r\ntwo.\r\n')).toEqual(['One two.']);
		});
	});

	describe('words', () => {
		it('a dash alone is no word', () => {
			expect(extractSentences('A — b.')[0].words).toEqual(['A', 'b.']);
		});

		it('a code span with characters joined to it is one word', () => {
			expect(extractSentences('Run `a b`, then x`y z` now.')[0].words).toEqual([
				'Run',
				'`a b`,',
				'then',
				'x`y z`',
				'now.',
			]);
		});

		it('a token of digits is a word; punctuation alone is not', () => {
			expect(extractSentences('In 2026 , done.')[0].words).toEqual([
				'In',
				'2026',
				'done.',
			]);
		});
	});

	describe('what holds no passage: where each region begins and ends', () => {
		it('frontmatter read from CRLF text ends at its closing line', () => {
			expect(texts('---\r\na: b\r\n---\r\nText.')).toEqual(['Text.']);
		});

		it('frontmatter with nothing between its lines holds nothing after it', () => {
			expect(texts('---\n---\nText.')).toEqual(['Text.']);
		});

		it('frontmatter of several lines holds all of them', () => {
			expect(texts('---\na: b\nc: d. E.\n---\nText.')).toEqual(['Text.']);
		});

		it('frontmatter never closed runs to the end', () => {
			expect(extractSentences('---\nText. More.')).toEqual([]);
		});

		it('a --- line after line 1 is no frontmatter', () => {
			expect(texts('one\n---\ntwo.')).toEqual(['one', 'two.']);
		});

		it('a closed fence holds its lines only', () => {
			expect(texts('```\nHidden. Text.\n```\nShown.')).toEqual(['Shown.']);
		});

		it('a fence with nothing between its lines holds nothing after it', () => {
			expect(texts('```\n```\nShown.')).toEqual(['Shown.']);
		});

		it('a longer run of the same character closes a fence', () => {
			expect(texts('```\nHidden.\n````\nShown.')).toEqual(['Shown.']);
		});

		it('a shorter run does not close a fence', () => {
			expect(texts('````\nHidden.\n```\nAlso hidden.')).toEqual([]);
		});

		it('a run of the other character does not close a fence', () => {
			expect(texts('```\nHidden.\n~~~\nAlso hidden.')).toEqual([]);
		});

		it('a fence inside a blockquote opens and closes behind its markers', () => {
			expect(texts('> ```\n> Hidden.\n> ```\nShown.')).toEqual(['Shown.']);
		});

		it('a fence marker with no space after the > opens a fence', () => {
			expect(texts('>```\nHidden.\n>```\nShown.')).toEqual(['Shown.']);
		});

		it('a fence marker behind spaces before the > opens a fence', () => {
			expect(texts('  > ```\nHidden.\n  > ```\nShown.')).toEqual(['Shown.']);
		});

		it('a fence marker behind leading spaces opens a fence', () => {
			expect(texts('  ```\nHidden.\n  ```\nShown.')).toEqual(['Shown.']);
		});

		it.each([
			['three backticks inside a line', 'Use ``` inline.'],
			['a code span opening the line', '`x` is code.'],
			['two backticks opening the line', '``a`` is code.'],
			['two tildes opening the line', '~~strike~~ done.'],
			['one tilde opening the line', '~strike done.'],
		])('does not open a fence: %s', (_name, markdown) => {
			expect(texts(markdown)).toHaveLength(1);
		});

		it('an HTML comment holds only through its closing line', () => {
			expect(texts('before.\n<!--\nHidden. Text.\n-->\nShown.')).toEqual([
				'before.',
				'Shown.',
			]);
		});

		it('a comment closed on its opening line holds no later line', () => {
			expect(texts('<!-- a. B -->\nShown.')).toEqual(['Shown.']);
		});

		it('an HTML comment never closed runs to the end', () => {
			expect(texts('Shown.\n<!-- a\nHidden. Text.')).toEqual(['Shown.']);
		});

		it('a comment opening after leading spaces holds its lines', () => {
			expect(extractSentences('  <!-- a. B -->')).toEqual([]);
		});

		it('a <!-- inside a line opens no comment', () => {
			expect(texts('Text <!-- not a comment --> more.')).toEqual([
				'Text <!-- not a comment --> more.',
			]);
		});
	});

	describe('what holds no passage: single lines', () => {
		it('a heading opens with one to six #', () => {
			expect(texts('###### Six\n####### seven')).toEqual(['####### seven']);
		});

		it('a # alone is a heading', () => {
			expect(texts('one\n#\ntwo')).toEqual(['one', 'two']);
		});

		it('a # inside a line is no heading', () => {
			expect(texts('C# is fine.')).toEqual(['C# is fine.']);
		});

		it('a # glued to its word is no heading', () => {
			expect(texts('#tag here.')).toEqual(['#tag here.']);
		});

		it('a heading inside a blockquote ends the passage', () => {
			expect(texts('before\n> # H\nafter')).toEqual(['before', 'after']);
		});

		it('a table row opens with a |', () => {
			expect(texts('Pipe |\nUse a | b here.')).toEqual([
				'Pipe | Use a | b here.',
			]);
		});

		it('a line of spaces ends a passage', () => {
			expect(texts('one\n  \ntwo.')).toEqual(['one', 'two.']);
		});

		it('a thematic break may have spaces around its marks', () => {
			expect(texts('one\n  - - -  \ntwo.')).toEqual(['one', 'two.']);
		});

		it.each([['* * *'], ['___'], ['- - - -']])(
			'a thematic break: %s',
			(markdown) => {
				expect(extractSentences(markdown)).toEqual([]);
			},
		);

		it('a line of two marks is no thematic break', () => {
			expect(texts('--')).toEqual(['--']);
		});

		it('a line ending in --- is no thematic break', () => {
			expect(texts('text ---')).toEqual(['text ---']);
		});

		it('a line opening with --- and holding text is no thematic break', () => {
			expect(texts('--- end.')).toEqual(['--- end.']);
		});

		it('a ::: line ends a passage', () => {
			expect(texts('before\n:::note\nafter')).toEqual(['before', 'after']);
		});

		it('a ::: inside a line is no ::: line', () => {
			expect(texts('Use ::: here.')).toEqual(['Use ::: here.']);
		});
	});

	describe('passages: blockquote and list markers', () => {
		it('stacked blockquote markers are all dropped', () => {
			expect(texts('> > Nested one.\n>> Nested two.')).toEqual([
				'Nested one.',
				'Nested two.',
			]);
		});

		it('a line of many blockquote markers holds its text', () => {
			expect(texts(`>${' >'.repeat(40)} x`)).toEqual(['x']);
		});

		it('a thematic break may mix its marks', () => {
			expect(texts('one\n-*-\ntwo')).toEqual(['one', 'two']);
		});

		it('whitespace runs collapse inside a code span too', () => {
			expect(texts('Run `a  b` now.')).toEqual(['Run `a b` now.']);
		});

		it('a closer after an abbreviation does not end its sentence', () => {
			expect(texts('Use (e.g.) Next one.')).toHaveLength(1);
		});

		it('a blockquote marker needs no space after it', () => {
			expect(texts('>Quoted.')).toEqual(['Quoted.']);
		});

		it('a blockquote marker may follow leading spaces', () => {
			expect(texts('  > Quoted.')).toEqual(['Quoted.']);
		});

		it('a > inside a line is no blockquote marker', () => {
			expect(texts('Use a > b here.')).toEqual(['Use a > b here.']);
		});

		it('a list marker may be indented, and its digits may be many', () => {
			expect(texts('   10. ten\n  - dash')).toEqual(['ten', 'dash']);
		});

		it('a marker needs a space after it', () => {
			expect(texts('-x\n1.5 is a number.')).toEqual(['-x 1.5 is a number.']);
		});

		it('a - inside a line is no list marker', () => {
			expect(texts('Use a - b dash.')).toEqual(['Use a - b dash.']);
		});

		it('a marker alone starts a passage holding what follows it', () => {
			expect(texts('- \n  Text.')).toEqual(['Text.']);
		});

		it('a bold lead-in is no list marker', () => {
			expect(texts('**Bold** then text.')).toEqual(['Bold then text.']);
		});
	});

	describe('boundaries: code spans, links and markers', () => {
		it('a code span at the end of the passage is read whole', () => {
			expect(texts('Run `x`')).toEqual(['Run `x`']);
		});

		it('a run of backticks closes only with a run of the same length', () => {
			expect(texts('Run ``a ` b`` now. Next one.')).toEqual([
				'Run ``a ` b`` now.',
				'Next one.',
			]);
		});

		it('a span skips a run of another length on its way to its twin', () => {
			expect(texts('Run `a. ``b. C` now.')).toEqual(['Run `a. ``b. C` now.']);
		});

		it('a double-backtick span holds a sentence end', () => {
			expect(texts('Run ``a. B`` now.')).toEqual(['Run ``a. B`` now.']);
		});

		it('a backtick run opens a span only where its twin follows', () => {
			expect(texts('Run `a` and `b. C` now. Next.')).toEqual([
				'Run `a` and `b. C` now.',
				'Next.',
			]);
		});

		it('a link needs its target right after its text', () => {
			expect(texts('See [x] later (y) here.')).toEqual([
				'See [x] later (y) here.',
			]);
		});

		it('a [ with no ] before a ( makes no link', () => {
			expect(texts('See [(a) now.')).toEqual(['See [(a) now.']);
		});

		it('a link needs a ] after its [', () => {
			expect(texts('See [x. Next one.')).toEqual(['See [x.', 'Next one.']);
		});

		it('a link reads as its text with no title', () => {
			expect(texts('See [the skill](./a.md) now.')).toEqual([
				'See the skill now.',
			]);
		});

		it('a link reads as its text with a long title', () => {
			expect(texts('See [skill](a.md "The title") now.')).toEqual([
				'See skill now.',
			]);
		});

		it('a target holding a space makes no link', () => {
			expect(texts('See [a](b c) now.')).toEqual(['See [a](b c) now.']);
		});

		it('a link target ends at the first )', () => {
			expect(texts('See [a](b)c) now.')).toEqual(['See ac) now.']);
		});

		it('a ] inside a code span does not close a link text', () => {
			expect(texts('See [a `]` b](c) now.')).toEqual(['See a `]` b now.']);
		});

		it('a link inside a sentence end keeps the sentence end', () => {
			expect(texts('See [a](b). Next one.')).toEqual(['See a.', 'Next one.']);
		});

		it('an _ ending the passage goes', () => {
			expect(texts('It ends_')).toEqual(['It ends']);
		});

		it('an _ between digits stays', () => {
			expect(texts('Use a_1 and 2_3 here.')).toEqual(['Use a_1 and 2_3 here.']);
		});

		it('an _ beside a digit and a space goes', () => {
			expect(texts('Use 1_ and _2 here.')).toEqual(['Use 1 and 2 here.']);
		});

		it('an * in a code span stays', () => {
			expect(texts('Run `a*b` now.')).toEqual(['Run `a*b` now.']);
		});

		it('an _ in a code span stays', () => {
			expect(texts('Run `_a_` now.')).toEqual(['Run `_a_` now.']);
		});

		it('whitespace runs of any kind become one space', () => {
			expect(texts('Two  spaces\there  and   more.')).toEqual([
				'Two spaces here and more.',
			]);
		});

		it('markers dropped leave no space at either end of a sentence', () => {
			expect(texts('** Text. **')).toEqual(['Text.']);
		});

		it('a passage of dropped markers holds no sentence', () => {
			expect(extractSentences('**\n* *')).toEqual([]);
		});
	});

	describe('boundaries: what ends a sentence, more cases', () => {
		it('an abbreviation earlier in the passage does not hold back a later end', () => {
			expect(texts('Use e.g. Alpha, then stop. Beta.')).toEqual([
				'Use e.g. Alpha, then stop.',
				'Beta.',
			]);
		});

		it('a § number earlier in the passage does not hold back a later end', () => {
			expect(texts('See § 2 now. Alpha here.')).toEqual([
				'See § 2 now.',
				'Alpha here.',
			]);
		});

		it('? and ! end a sentence after a § and a number', () => {
			expect(texts('See § 2? Alpha here.')).toEqual([
				'See § 2?',
				'Alpha here.',
			]);
		});

		it('? ends a sentence after vs', () => {
			expect(texts('Is it vs? Alpha here.')).toEqual([
				'Is it vs?',
				'Alpha here.',
			]);
		});

		it('repeated marks end a sentence at the last one', () => {
			expect(texts('Wait... Next one.')).toEqual(['Wait...', 'Next one.']);
		});

		it('several closers after the mark stay in the sentence', () => {
			expect(texts('He said (“go.”) Next.')).toEqual([
				'He said (“go.”)',
				'Next.',
			]);
		});

		it('a mark at the end of the passage ends the last sentence', () => {
			expect(texts('One. Two.')).toEqual(['One.', 'Two.']);
		});

		it('a sentence opening with a code span reports the line of that span', () => {
			expect(
				extractSentences('`a`\nDone. `x`\nruns.').map((s) => [s.text, s.line]),
			).toEqual([
				['`a` Done.', 1],
				['`x` runs.', 2],
			]);
		});
	});

	describe('words, more cases', () => {
		it('an unclosed backtick is a plain character, no word of its own', () => {
			expect(extractSentences('Done ` x.')[0].words).toEqual(['Done', 'x.']);
		});

		it('a code span of punctuation alone is a word', () => {
			expect(extractSentences('Use `-`, then.')[0].words).toEqual([
				'Use',
				'`-`,',
				'then.',
			]);
		});

		it('a token of several punctuation marks is no word', () => {
			expect(extractSentences('A -- b.')[0].words).toEqual(['A', 'b.']);
		});

		it('a code span followed by a space ends its word', () => {
			expect(extractSentences('Run `a` now.')[0].words).toEqual([
				'Run',
				'`a`',
				'now.',
			]);
		});

		it('a space inside a code span stays inside its word', () => {
			expect(extractSentences('Run x`a b`y now.')[0].words).toEqual([
				'Run',
				'x`a b`y',
				'now.',
			]);
		});

		it('a letter outside A–Z or a digit makes a word', () => {
			expect(extractSentences('é , ٣ , ... done.')[0].words).toEqual([
				'é',
				'٣',
				'done.',
			]);
		});
	});
});
