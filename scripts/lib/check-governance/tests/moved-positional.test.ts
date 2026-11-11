import { describe, expect, it } from 'vitest';
import listMovedPositional from '../moved-positional.mjs';
import outlineDocuments from '../outline-documents.mjs';
import parseDocument from '../parse.mjs';

function outline(files: Record<string, string>) {
	return outlineDocuments(
		Object.entries(files).map(([path, content]) =>
			parseDocument({ path, content }),
		),
	);
}

function list(
	working: Record<string, string>,
	baseline: Record<string, string>,
) {
	return listMovedPositional(outline(working), outline(baseline));
}

const FORM = 'The form above names every field that the reader must fill in.';

const LOOKUP = 'The lookup below maps each key to the value it stands for.';

const NEIGHBOUR = 'Each key maps to one value only here.';

const FORM_BASELINE = {
	'A.md': `# A\n\n## Form\n\n| field | value |\n\n${FORM}\n`,
	'HUMANS.md': '# Humans\n\n## Notes\n\nNothing yet.\n',
};

function formMovedTo(notes: string) {
	return list(
		{
			'A.md': '# A\n\n## Form\n\n| field | value |\n',
			'HUMANS.md': `# Humans\n\n## Notes\n\n${notes}\n`,
		},
		FORM_BASELINE,
	);
}

const LOOKUP_BASELINE = {
	'A.md': `# A\n\n## Lookup\n\n${LOOKUP}\n\n${NEIGHBOUR}\n`,
	'B.md': '# B\n\n## Keys\n\nNothing yet.\n',
};

function formMovedToShort(sentence: string) {
	return list(
		{
			'A.md': '# A\n\n## Form\n\nOther words.\n',
			'HUMANS.md': `# Humans\n\n## Notes\n\n${sentence}\n`,
		},
		{
			'A.md': `# A\n\n## Form\n\n${sentence}\n`,
			'HUMANS.md': '# Humans\n\n## Notes\n\nNothing yet.\n',
		},
	);
}

function moveCase(moved: string, baselineText = moved) {
	return list(
		{
			'A.md': '# A\n\n## Form\n\nOther words.\n',
			'B.md': `# B\n\n## Notes\n\n${moved}\n`,
		},
		{
			'A.md': `# A\n\n## Form\n\n${baselineText}\n`,
			'B.md': '# B\n\n## Notes\n\nNothing yet.\n',
		},
	);
}

describe('listMovedPositional', () => {
	describe('zero', () => {
		it('no documents list nothing', () => {
			expect(listMovedPositional([], [])).toEqual([]);
		});

		it('a sentence that did not move is not listed', () => {
			expect(list(FORM_BASELINE, FORM_BASELINE)).toEqual([]);
		});

		it('an added sentence holding a position word is not listed', () => {
			expect(
				list(
					{
						'A.md': '# A\n\n## Form\n\nOther words.\n',
						'B.md': `# B\n\n## Notes\n\n${FORM}\n`,
					},
					{
						'A.md': '# A\n\n## Form\n\nOther words.\n',
						'B.md': '# B\n\n## Notes\n\nNothing yet.\n',
					},
				),
			).toEqual([]);
		});

		it('a sentence still standing at one of its baseline homes is not listed', () => {
			expect(
				list(
					{
						'A.md': `# A\n\n## First\n\nOther words.\n\n## Second\n\n${FORM}\n`,
					},
					{
						'A.md': `# A\n\n## First\n\n${FORM}\n\n## Second\n\n${FORM}\n`,
					},
				),
			).toEqual([]);
		});
	});

	describe('one', () => {
		it('a sentence moved to another document with a position word is advisory at the word', () => {
			expect(formMovedTo(FORM)).toEqual([
				{
					path: 'HUMANS.md',
					line: 5,
					check: 'moved-positional',
					severity: 'advisory',
					message: `"${FORM}" moved from A.md#form; 0/0 of the blocks above it there came along — re-read it where it now stands: does each position word and link still point where it meant?`,
				},
			]);
		});

		it('a sentence whose neighbours stayed behind says none came along', () => {
			expect(
				list(
					{
						'A.md': `# A\n\n## Lookup\n\n${NEIGHBOUR}\n`,
						'B.md': `# B\n\n## Keys\n\n${LOOKUP}\n`,
					},
					LOOKUP_BASELINE,
				)[0].message,
			).toContain(
				'moved from A.md#lookup; 0/1 of the blocks below it there came along — NONE — re-read',
			);
		});

		it('a sentence whose neighbour came along counts it', () => {
			expect(
				list(
					{
						'A.md': '# A\n\n## Lookup\n\nOther words.\n',
						'B.md': `# B\n\n## Keys\n\n${LOOKUP}\n\n${NEIGHBOUR}\n`,
					},
					LOOKUP_BASELINE,
				)[0].message,
			).toContain('; 1/1 of the blocks below it there came along — re-read');
		});

		it('a neighbour that came along to the other side is not counted', () => {
			expect(
				list(
					{
						'A.md': '# A\n\n## Lookup\n\nOther words.\n',
						'B.md': `# B\n\n## Keys\n\n${NEIGHBOUR}\n\n${LOOKUP}\n`,
					},
					LOOKUP_BASELINE,
				)[0].message,
			).toContain('; 0/1 of the blocks below it there came along — NONE');
		});
	});

	describe('many', () => {
		it('a sentence moved under another section of its own document is listed', () => {
			expect(
				list(
					{
						'A.md':
							'# A\n\n## Old\n\nOther words.\n\n## New\n\nThis section calls the gate unconditional for every change that lands.\n',
					},
					{
						'A.md':
							'# A\n\n## Old\n\nThis section calls the gate unconditional for every change that lands.\n\n## New\n\nOther text.\n',
					},
				),
			).toEqual([
				{
					path: 'A.md',
					line: 9,
					check: 'moved-positional',
					severity: 'advisory',
					message:
						'"This section calls the gate unconditional for every change that lands." moved from A.md#old — re-read it where it now stands: does each position word and link still point where it meant?',
				},
			]);
		});

		it('a count of paragraphs is a position word, with no came-along count', () => {
			expect(
				list(
					{
						'A.md': '# A\n\n## Rules\n\nOther words.\n',
						'HUMANS.md':
							'# Humans\n\n## Notes\n\nThe three paragraphs above set out the rule for every author.\n',
					},
					{
						'A.md':
							'# A\n\n## Rules\n\nThe three paragraphs above set out the rule for every author.\n',
						'HUMANS.md': '# Humans\n\n## Notes\n\nNothing yet.\n',
					},
				)[0].message,
			).toBe(
				'"The three paragraphs above set out the rule for every author." moved from A.md#rules — re-read it where it now stands: does each position word and link still point where it meant?',
			);
		});

		it('a sentence moved into a longer paragraph is listed', () => {
			expect(
				formMovedTo(
					`Some new lead text here. ${FORM} And more trailing words follow it.`,
				).length,
			).toBe(1);
		});

		it('two moved sentences in one block are two items', () => {
			expect(
				list(
					{
						'A.md':
							'# A\n\n## Form\n\n| field | value |\n\n## Lookup\n\nOther words.\n',
						'HUMANS.md': `# Humans\n\n## Notes\n\n${FORM} ${LOOKUP}\n`,
					},
					{
						'A.md': `# A\n\n## Form\n\n| field | value |\n\n${FORM}\n\n## Lookup\n\n${LOOKUP}\n`,
						'HUMANS.md': '# Humans\n\n## Notes\n\nNothing yet.\n',
					},
				).length,
			).toBe(2);
		});

		it('a moved sentence holding a link into its own document is listed with it', () => {
			expect(
				list(
					{
						'A.md': '# A\n\n## Old\n\nOther words.\n',
						'B.md':
							'# B\n\n## Notes\n\nThe rule in [§ Gate](#gate) holds for every change we make.\n',
					},
					{
						'A.md':
							'# A\n\n## Old\n\nThe rule in [§ Gate](#gate) holds for every change we make.\n',
						'B.md': '# B\n\n## Notes\n\nNothing yet.\n',
					},
				)[0].message,
			).toBe(
				'"The rule in [§ Gate](#gate) holds for every change we make." moved from A.md#old; same-document link #gate — re-read it where it now stands: does each position word and link still point where it meant?',
			);
		});

		it('lists the items of one change, and only them', () => {
			expect(
				list(
					{
						'A.md':
							'# A\n\n## Form\n\n| field | value |\n\n## Lookup\n\nOther words.\n\n## Old\n\nUnmoved words that stay where they always were in this file.\n',
						'HUMANS.md': `# Humans\n\n## Notes\n\n${FORM}\n\n${LOOKUP}\n\nThe rule in [§ Gate](#gate) holds for every change we make.\n\nThe rule names every field that the reader must fill in.\n`,
					},
					{
						'A.md': `# A\n\n## Form\n\n| field | value |\n\n${FORM}\n\n## Lookup\n\n${LOOKUP}\n\n## Old\n\nThe rule in [§ Gate](#gate) holds for every change we make.\n\nUnmoved words that stay where they always were in this file.\n\nThe rule names every field that the reader must fill in.\n`,
						'HUMANS.md': '# Humans\n\n## Notes\n\nNothing yet.\n',
					},
				).length,
			).toBe(3);
		});

		it('items come in the order of the working documents, whatever the baseline order', () => {
			expect(
				list(
					{
						'A.md':
							'# A\n\n## Lookup\n\nOther words.\n\n## Form\n\nOther words.\n',
						'B.md': `# B\n\n## Notes\n\n${FORM}\n`,
						'C.md': `# C\n\n## Keys\n\n${LOOKUP}\n`,
					},
					{
						'A.md': `# A\n\n## Lookup\n\n${LOOKUP}\n\n## Form\n\n${FORM}\n`,
						'B.md': '# B\n\n## Notes\n\nNothing yet.\n',
						'C.md': '# C\n\n## Keys\n\nNothing yet.\n',
					},
				).map((item) => [item.path, item.line]),
			).toEqual([
				['B.md', 5],
				['C.md', 5],
			]);
		});

		it('a same-document link in another sentence of its block is not its own', () => {
			expect(
				moveCase(
					'See [§ Notes](#notes) first. The rule names every field that the reader must fill in. See [§ Notes](#notes) again.',
				),
			).toEqual([]);
		});
	});

	describe('boundaries', () => {
		it('a moved sentence of eight words is listed', () => {
			expect(
				formMovedToShort('The form above names every field we fill.').length,
			).toBe(1);
		});

		it('a moved sentence of seven words is not', () => {
			expect(
				formMovedToShort('The form above names every field here.'),
			).toEqual([]);
		});

		it('a moved sentence with no position word and no own link is not listed', () => {
			expect(
				list(
					{
						'A.md': '# A\n\n## Old\n\nOther words.\n',
						'B.md':
							'# B\n\n## Notes\n\nThe rule names every field that the reader must fill in.\n',
					},
					{
						'A.md':
							'# A\n\n## Old\n\nThe rule names every field that the reader must fill in.\n',
						'B.md': '# B\n\n## Notes\n\nNothing yet.\n',
					},
				),
			).toEqual([]);
		});

		it('a position word inside a longer word is none', () => {
			expect(
				formMovedToShort(
					'The aboveground form names every field that the reader must fill in.',
				),
			).toEqual([]);
		});

		it('an item is reported at the line of its position word in a wrapped block', () => {
			expect(
				formMovedTo(`Some lead words come first here.\n${FORM}`)[0].line,
			).toBe(6);
		});

		it('an excerpt starts fifty characters before the position word, after an ellipsis', () => {
			expect(
				formMovedTo(
					`Some new lead text here, long enough to be cut before. ${FORM} And more trailing words follow it here, long enough to be cut after.`,
				)[0].message,
			).toContain('"…text here, long enough to be cut before. The form above');
		});

		it('an excerpt ends seventy characters from the position word, before an ellipsis', () => {
			expect(
				formMovedTo(
					`Some new lead text here, long enough to be cut before. ${FORM} And more trailing words follow it here, long enough to be cut after.`,
				)[0].message,
			).toContain('. And more trailin…" moved from A.md#form');
		});

		it('an excerpt is anchored at the position word, so a word far into its sentence opens it with an ellipsis', () => {
			expect(
				moveCase(
					'The rules that each careful author on this whole team must follow are set out above.',
				)[0].message,
			).toContain(
				'"…author on this whole team must follow are set out above." moved',
			);
		});

		it.each([
			['a double space', '  '],
			['a tab', '\t'],
		])('the excerpt reads %s inside a line as one space', (_name, gap) => {
			expect(
				moveCase(
					`The form${gap}above names every field that the reader must fill in.`,
				)[0].message,
			).toContain('"The form above names every field');
		});

		it('a neighbour of three words is not counted', () => {
			expect(
				list(
					{
						'A.md': '# A\n\n## Lookup\n\nOther words.\n',
						'B.md': `# B\n\n## Keys\n\n${LOOKUP}\n`,
					},
					{
						'A.md': `# A\n\n## Lookup\n\n${LOOKUP}\n\nThree words here.\n`,
						'B.md': '# B\n\n## Keys\n\nNothing yet.\n',
					},
				)[0].message,
			).toContain('; 0/0 of the blocks below it there came along — re-read');
		});

		it('a neighbour of four words is counted', () => {
			expect(
				list(
					{
						'A.md': '# A\n\n## Lookup\n\nOther words.\n',
						'B.md': `# B\n\n## Keys\n\n${LOOKUP}\n`,
					},
					{
						'A.md': `# A\n\n## Lookup\n\n${LOOKUP}\n\nFour words are here.\n`,
						'B.md': '# B\n\n## Keys\n\nNothing yet.\n',
					},
				)[0].message,
			).toContain('; 0/1 of the blocks below it there came along — NONE');
		});

		it('a block above the old section is no neighbour above', () => {
			expect(
				list(
					{
						'A.md':
							'# A\n\n## Before\n\nThese words sit in another section.\n\n## Form\n\nOther words.\n',
						'B.md': `# B\n\n## Notes\n\n${FORM}\n`,
					},
					{
						'A.md': `# A\n\n## Before\n\nThese words sit in another section.\n\n## Form\n\n${FORM}\n`,
						'B.md': '# B\n\n## Notes\n\nNothing yet.\n',
					},
				)[0].message,
			).toContain('; 0/0 of the blocks above it there came along — re-read');
		});

		it('a sentence above every heading counts no neighbour below it either', () => {
			expect(
				list(
					{
						'A.md': `${NEIGHBOUR}\n\n# A\n\nOther.\n`,
						'B.md': `# B\n\n## Keys\n\n${LOOKUP}\n`,
					},
					{
						'A.md': `${LOOKUP}\n\n${NEIGHBOUR}\n\n# A\n\nOther.\n`,
						'B.md': '# B\n\n## Keys\n\nNothing yet.\n',
					},
				)[0].message,
			).toContain(
				'moved from A.md#; 0/0 of the blocks below it there came along — re-read',
			);
		});

		it('a piece of fewer than eight words in a longer block is no sentence', () => {
			expect(
				list(
					{
						'A.md': '# A\n\n## Old\n\nOther words.\n',
						'B.md':
							'# B\n\n## Notes\n\nSome new words open this block for us here. See below.\n',
					},
					{
						'A.md':
							'# A\n\n## Old\n\nOther old words opened that block for them there. See below.\n',
						'B.md': '# B\n\n## Notes\n\nNothing yet.\n',
					},
				),
			).toEqual([]);
		});

		it('a sentence ends at a mark followed by a run of whitespace', () => {
			expect(
				moveCase(`Some other lead words here.  ${FORM}`, FORM).length,
			).toBe(1);
		});

		it('a same-document link opening the sentence is listed', () => {
			expect(
				moveCase(
					'[§ Notes](#notes) holds the rule for every change we make here.',
				).length,
			).toBe(1);
		});
	});
	describe('simple', () => {
		it('the old place is the first baseline sentence of the key', () => {
			expect(
				list(
					{
						'A.md':
							'# A\n\n## First\n\nOther words.\n\n## Second\n\nOther words.\n',
						'B.md': `# B\n\n${FORM}\n`,
					},
					{
						'A.md': `# A\n\n## First\n\n${FORM}\n\n## Second\n\n${FORM}\n`,
						'B.md': '# B\n\nOther.\n',
					},
				)[0].message,
			).toContain('moved from A.md#first;');
		});

		it('a position word inside a code span is none', () => {
			expect(
				moveCase(
					'The `above` token names every field that the reader must fill in.',
				),
			).toEqual([]);
		});

		it('a space inside a position phrase may be several', () => {
			expect(
				moveCase('The rules in the  following list bind every author here now.')
					.length,
			).toBe(1);
		});

		it('a sentence ends at a semicolon too', () => {
			expect(moveCase(`Some other lead words here; ${FORM}`, FORM).length).toBe(
				1,
			);
		});

		it('a sentence may open with emphasis', () => {
			expect(
				moveCase(
					'Some new lead text is here. *The form above* names every field that the reader must fill in.',
					'*The form above* names every field that the reader must fill in.',
				).length,
			).toBe(1);
		});

		it('neighbours are counted within the old section only', () => {
			expect(
				list(
					{
						'A.md':
							'# A\n\n## Lookup\n\nOther words.\n\n## Other\n\nThese words sit in another section.\n',
						'B.md': `# B\n\n## Keys\n\n${LOOKUP}\n`,
					},
					{
						'A.md': `# A\n\n## Lookup\n\n${LOOKUP}\n\n## Other\n\nThese words sit in another section.\n`,
						'B.md': '# B\n\n## Keys\n\nNothing yet.\n',
					},
				)[0].message,
			).toContain('; 0/0 of the blocks below it there came along — re-read');
		});

		it('a link into its own document by its path is a same-document link', () => {
			expect(
				moveCase(
					'The rule in [§ Notes](./B.md#notes) holds for every change we make.',
				).length,
			).toBe(1);
		});

		it('the excerpt keeps the code spans of the text', () => {
			expect(
				moveCase(
					'The `form` above names every field that the reader must fill in.',
				)[0].message,
			).toContain('"The `form` above names every field');
		});

		it('a heading holds no sentence', () => {
			expect(
				moveCase(
					'## The form above names every field that the reader must fill in',
				),
			).toEqual([]);
		});

		it('a link into another document is no same-document link', () => {
			expect(
				moveCase(
					'The rule in [§ Form](./A.md#form) holds for every change we make.',
				),
			).toEqual([]);
		});

		it('a neighbour that came along to the same side counts though its prose also stands on the other side', () => {
			expect(
				list(
					{
						'A.md': '# A\n\n## Form\n\nOther words.\n',
						'B.md': `# B\n\n## Notes\n\n${NEIGHBOUR}\n\n${FORM}\n\n${NEIGHBOUR}\n`,
					},
					{
						'A.md': `# A\n\n## Form\n\n${NEIGHBOUR}\n\n${FORM}\n`,
						'B.md': '# B\n\n## Notes\n\nNothing yet.\n',
					},
				)[0].message,
			).toContain('; 1/1 of the blocks above it there came along — re-read');
		});
	});
	describe('every listed form', () => {
		it.each([
			['this file'],
			['this document'],
			['this table'],
			['this list'],
			['this paragraph'],
			['this step'],
			['the following'],
			['preceding'],
			['the next section'],
			['the next paragraph'],
			['the previous section'],
			['the previous paragraph'],
			['two paragraphs'],
			['three sections'],
			['four bullets'],
			['five items'],
			['below'],
		])('the position word %s lists a moved sentence', (phrase) => {
			expect(
				moveCase(
					`The rule in ${phrase} binds every author who writes here now.`,
				).length,
			).toBe(1);
		});

		it.each([
			['this  file'],
			['the  next section'],
			['the previous  paragraph'],
			['five  items'],
		])(
			'the position word %s, a space in it several, lists a moved sentence',
			(phrase) => {
				expect(
					moveCase(
						`The rule in ${phrase} binds every author who writes here now.`,
					).length,
				).toBe(1);
			},
		);

		it.each([['!'], ['?'], [':']])(
			'a sentence ends at %s followed by an upper-case letter',
			(mark) => {
				expect(
					moveCase(`Some other lead words here${mark} ${FORM}`, FORM).length,
				).toBe(1);
			},
		);

		it.each([
			['_The form_ above names every field that the reader must fill in.'],
			['`The` form above names every field that the reader must fill in.'],
			['"The form above" names every field that the reader must fill in.'],
			['(The form above) names every field that the reader must fill in.'],
			[
				'[The form above](#form) names every field that the reader must fill in.',
			],
		])('a sentence may open as %s', (sentence) => {
			expect(
				moveCase(`Some new lead text is here. ${sentence}`, sentence).length,
			).toBe(1);
		});

		it('a heading is no neighbour that came along', () => {
			expect(
				list(
					{
						'A.md': '# A\n\n## The form and all its fields\n\nOther words.\n',
						'B.md': `# B\n\n## Notes\n\n${FORM}\n`,
					},
					{
						'A.md': `# A\n\n## The form and all its fields\n\n${FORM}\n`,
						'B.md': '# B\n\n## Notes\n\nNothing yet.\n',
					},
				)[0].message,
			).toContain('; 0/0 of the blocks above it there came along — re-read');
		});

		it('a neighbour counts when any block of that document on that side has its prose', () => {
			expect(
				list(
					{
						'A.md': '# A\n\n## Lookup\n\nOther words.\n',
						'B.md': `# B\n\n## Keys\n\n${LOOKUP}\n\n${NEIGHBOUR}\n`,
						'C.md': `# C\n\n${NEIGHBOUR}\n`,
					},
					{ ...LOOKUP_BASELINE, 'C.md': `# C\n\n${NEIGHBOUR}\n` },
				)[0].message,
			).toContain('; 1/1 of the blocks below it there came along — re-read');
		});

		it("a sentence above every heading moved from its document's empty home, with no neighbour", () => {
			expect(
				list(
					{
						'A.md': '# A\n\nOther.\n',
						'B.md': `# B\n\n## Notes\n\n${FORM}\n`,
					},
					{
						'A.md': `${FORM}\n\n# A\n\nOther.\n`,
						'B.md': '# B\n\n## Notes\n\nNothing yet.\n',
					},
				)[0].message,
			).toContain(
				'moved from A.md#; 0/0 of the blocks above it there came along — re-read',
			);
		});
	});
});
