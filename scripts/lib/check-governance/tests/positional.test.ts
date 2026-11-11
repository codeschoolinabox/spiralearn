import { describe, expect, it } from 'vitest';
import outlineDocuments from '../outline-documents.mjs';
import parseDocument from '../parse.mjs';
import checkPositional from '../positional.mjs';

function outline(files: Record<string, string>) {
	return outlineDocuments(
		Object.entries(files).map(([path, content]) =>
			parseDocument({ path, content }),
		),
	);
}

function checkOne(content: string) {
	return checkPositional(outline({ 'A.md': content }));
}

const TABLE =
	'| Value | Meaning |\n| --- | --- |\n| `data` | the data twin |\n';

function linkBefore(sideWords: string) {
	return checkOne(
		`# A\n\nSee [§ B](#b) ${sideWords} for the rule.\n\n## B\n\nThe rule.\n`,
	);
}

describe('checkPositional', () => {
	describe('zero', () => {
		it('no documents raise no finding', () => {
			expect(checkPositional([])).toEqual([]);
		});

		it('a link with no side word after it is not judged', () => {
			expect(linkBefore('now')).toEqual([]);
		});

		it('a named row with no side word after it is not judged', () => {
			expect(checkOne('# Twins\n\nThe `data` row argues at length.\n')).toEqual(
				[],
			);
		});
	});

	describe('one', () => {
		it('a section link saying below of a section below raises no finding', () => {
			expect(linkBefore('below')).toEqual([]);
		});

		it('a section link saying above of a section below is advisory at the link', () => {
			expect(linkBefore('above')).toEqual([
				{
					path: 'A.md',
					line: 3,
					check: 'positional',
					severity: 'advisory',
					message:
						'[§ B](#b) above: § B is below this line (line 5) — fix: say "below", or link the referent instead of placing it',
				},
			]);
		});

		it('a section link saying below of a section above is reported', () => {
			expect(
				checkOne(
					'# A\n\n## B\n\nThe rule.\n\n## C\n\nSee [§ B](#b) below for the rule.\n',
				)[0].message,
			).toContain('§ B is above this line (line 3) — fix: say "above"');
		});

		it('a section link saying above of a section above raises no finding', () => {
			expect(
				checkOne(
					'# A\n\n## B\n\nThe rule.\n\n## C\n\nSee [§ B](#b) above for the rule.\n',
				),
			).toEqual([]);
		});

		it("a named row saying below of a row above is advisory at the row's the", () => {
			expect(
				checkOne(
					`# Twins\n\n${TABLE}\nThe \`data\` row argues at length below.\n`,
				),
			).toEqual([
				{
					path: 'A.md',
					line: 7,
					check: 'positional',
					severity: 'advisory',
					message:
						'the `data` row … below: the `data` row is above this line (line 5) — fix: say "above", or link the referent instead of placing it',
				},
			]);
		});

		it('a named row saying above of a row above raises no finding', () => {
			expect(
				checkOne(
					`# Twins\n\n${TABLE}\nThe \`data\` row argues at length above.\n`,
				),
			).toEqual([]);
		});
	});

	describe('many', () => {
		it('one row on the side among several of the name is enough', () => {
			expect(
				checkOne(
					`# Twins\n\n${TABLE}\nThe \`data\` row argues below.\n\n| \`data\` | again |\n`,
				),
			).toEqual([]);
		});

		it('every row of the name on the wrong side is listed', () => {
			expect(
				checkOne(
					`# Twins\n\n${TABLE}| \`data\` | again |\n\nThe \`data\` row argues below.\n`,
				)[0].message,
			).toContain('is above this line (line 5, 6)');
		});

		it('a link and a named row in one block come by offset', () => {
			expect(
				checkOne(
					`# Twins\n\n${TABLE}\nThe \`data\` row is below, and [§ Twins](#twins) is below.\n`,
				).map((finding) => finding.message.slice(0, 9)),
			).toEqual(['the `data', '[§ Twins]']);
		});
	});

	describe('boundaries', () => {
		it('three words before the side word are judged', () => {
			expect(linkBefore('is just right above').length).toBe(1);
		});

		it('four words before the side word are not', () => {
			expect(linkBefore('is just about right above')).toEqual([]);
		});

		it('six words between row and its side word are judged', () => {
			expect(
				checkOne(
					`# Twins\n\n${TABLE}\nThe \`data\` row argues at length and in full below.\n`,
				).length,
			).toBe(1);
		});

		it('seven words between row and its side word are not', () => {
			expect(
				checkOne(
					`# Twins\n\n${TABLE}\nThe \`data\` row argues at length and in full there below.\n`,
				),
			).toEqual([]);
		});

		it('a clause ending before the side word leaves it out', () => {
			expect(linkBefore('is listed. Above')).toEqual([]);
		});

		it('a side word inside a longer word is none', () => {
			expect(linkBefore('aboveground')).toEqual([]);
		});

		it('a side word in capitals is read', () => {
			expect(linkBefore('ABOVE').length).toBe(1);
		});

		it('a named row on a wrapped line is reported at the line of its the', () => {
			expect(
				checkOne(
					`# Twins\n\n${TABLE}\nSome words come first and then\nthe \`data\` row argues below.\n`,
				)[0].line,
			).toBe(8);
		});

		it.each(['below', 'above'])(
			'a row naming itself as %s is reported, its own line on neither side',
			(side) => {
				expect(
					checkOne(
						`# Twins\n\n| Value | Meaning |\n| --- | --- |\n| \`data\` | see the \`data\` row ${side} |\n`,
					).length,
				).toBe(1);
			},
		);
	});

	describe('reading the text', () => {
		it('a side word inside a code span is none', () => {
			expect(
				checkPositional(
					outline({
						'A.md':
							'# A\n\nSee [§ B](#b) `above` for the rule.\n\n## B\n\nThe rule.\n',
					}),
				),
			).toEqual([]);
		});

		it('a link to a section of another document is not judged, whichever side it says', () => {
			expect(
				checkPositional(
					outline({
						'A.md': '# A\n\nSee [§ B](./B.md#b) below.\n',
						'B.md': '# B\n\nText.\n',
					}),
				),
			).toEqual([]);
		});

		it('the moved-row fix says the side the text said', () => {
			expect(
				checkPositional(
					outline({
						'docs/A.md': '# A\n\nThe `data` row argues above.\n',
						'B.md': `# Twins\n\n${TABLE}`,
					}),
				)[0].message,
			).toContain('instead of "above"');
		});

		it('a first cell is read with its * removed', () => {
			expect(
				checkPositional(
					outline({
						'A.md':
							'# Twins\n\n| Value | Meaning |\n| --- | --- |\n| **data** | the data twin |\n\nThe `data` row argues above.\n',
					}),
				),
			).toEqual([]);
		});

		it('a the inside a longer word opens no named row', () => {
			expect(
				checkPositional(
					outline({ 'A.md': '# A\n\nA lathe `data` row below.\n' }),
				),
			).toEqual([]);
		});

		it('the moved-row fix names the first document holding the row', () => {
			expect(
				checkPositional(
					outline({
						'docs/A.md': '# A\n\nThe `data` row argues below.\n',
						'B.md': `# Twins\n\n${TABLE}`,
						'C.md': `# Other\n\n${TABLE}`,
					}),
				)[0].message,
			).toContain('now lives in B.md § Twins');
		});

		it('the subject writes the side word lower-case', () => {
			expect(
				checkPositional(
					outline({
						'A.md': '# A\n\nSee [§ B](#b) ABOVE for it.\n\n## B\n\nThe rule.\n',
					}),
				)[0].message,
			).toContain('[§ B](#b) above:');
		});

		it("a link on a block's second line is reported at its own line", () => {
			expect(
				checkPositional(
					outline({
						'A.md':
							'# A\n\nSome words first and\nsee [§ B](#b) above for it.\n\n## B\n\nThe rule.\n',
					}),
				)[0].line,
			).toBe(4);
		});

		it('a named row with two spaces is still read', () => {
			expect(
				checkPositional(
					outline({
						'A.md':
							'# T\n\n| Value | M |\n| --- | --- |\n| `data` | d |\n\nThe  `data`  row argues below.\n',
					}),
				).length,
			).toBe(1);
		});

		it.each([
			[
				'before a side word',
				'# A\n\nSee [§ B](#b) éabove for the rule.\n\n## B\n\nThe rule.\n',
			],
			[
				'after a side word',
				'# A\n\nSee [§ B](#b) aboveé for the rule.\n\n## B\n\nThe rule.\n',
			],
			[
				'before the',
				`# Twins\n\n${TABLE}\nAn éthe \`data\` row argues below.\n`,
			],
			['after row', `# Twins\n\n${TABLE}\nThe \`data\` rowé argues below.\n`],
		])(
			'a non-ASCII letter directly %s leaves no whole word',
			(_where, content) => {
				expect(checkOne(content)).toEqual([]);
			},
		);

		it.each([
			[
				'a digit before a side word',
				'# A\n\nSee [§ B](#b) 2above for the rule.\n\n## B\n\nThe rule.\n',
			],
			[
				'an _ after a side word',
				'# A\n\nSee [§ B](#b) above_x for the rule.\n\n## B\n\nThe rule.\n',
			],
			[
				'a digit before the',
				`# Twins\n\n${TABLE}\nAn 2the \`data\` row argues below.\n`,
			],
		])('%s leaves no whole word', (_where, content) => {
			expect(checkOne(content)).toEqual([]);
		});

		it('a named row in capitals is read', () => {
			expect(
				checkOne(`# Twins\n\n${TABLE}\nTHE \`data\` ROW argues below.\n`)
					.length,
			).toBe(1);
		});

		it('a code span before the side word counts no words', () => {
			expect(linkBefore('`a b c d` above').length).toBe(1);
		});

		it.each([';', ':', '!', '?', '(', ')', '"'])(
			'%s ends the clause',
			(mark) => {
				expect(
					checkPositional(
						outline({
							'A.md': `# A\n\nSee [§ B](#b) is listed${mark} above for it.\n\n## B\n\nThe rule.\n`,
						}),
					),
				).toEqual([]);
			},
		);
	});

	describe('interfaces', () => {
		it('a link to a section of another document is not judged', () => {
			expect(
				checkPositional(
					outline({
						'A.md': '# A\n\nSee [§ B](./B.md#b) above.\n',
						'B.md': '# B\n\nText.\n',
					}),
				),
			).toEqual([]);
		});

		it.each([
			['the whole document', './A.md'],
			['a fragment no heading has', '#nowhere'],
		])(
			'a link to its own document naming %s is not judged',
			(_target, target) => {
				expect(
					checkOne(
						`# A\n\nSee [the rule](${target}) below for it.\n\n## B\n\nThe rule.\n`,
					),
				).toEqual([]);
			},
		);

		it('a named row whose the sits inside a code span is not judged', () => {
			expect(
				checkOne(`# Twins\n\n${TABLE}\n\`\`the \`data\` row\`\` below.\n`),
			).toEqual([]);
		});

		it('a row naming the name in its second cell only is no referent', () => {
			expect(
				checkOne(
					'# Twins\n\nThe `data` row argues below.\n\n| x | `data` |\n',
				)[0].message,
			).toContain('this document has no table row whose first cell is `data`');
		});
	});

	describe('exceptions', () => {
		it('a named row left nowhere is reported with no home', () => {
			expect(
				checkOne('# Twins\n\nThe `data` row argues below.\n')[0].message,
			).toBe(
				'the `data` row … below: this document has no table row whose first cell is `data` — fix: no corpus document has a `data` row now — name where its argument lives, with a link',
			);
		});

		it('a named row that moved to another document is reported with its new home', () => {
			expect(
				checkPositional(
					outline({
						'docs/A.md': '# A\n\nThe `data` row argues below.\n',
						'B.md': `# Twins\n\n${TABLE}`,
					}),
				)[0].message,
			).toContain(
				'fix: the `data` row now lives in B.md § Twins — link ../B.md#twins instead of "below"',
			);
		});

		it("the moved-row fix names the section of the home document's first such row", () => {
			expect(
				checkPositional(
					outline({
						'docs/A.md': '# A\n\nThe `data` row argues below.\n',
						'B.md': `# B\n\n## One\n\n${TABLE}\n## Two\n\n| \`data\` | again |\n`,
					}),
				)[0].message,
			).toContain(
				'fix: the `data` row now lives in B.md § One — link ../B.md#one instead of "below"',
			);
		});

		it('a named row that moved above the first heading of another document is placed at its top', () => {
			expect(
				checkPositional(
					outline({
						'docs/A.md': '# A\n\nThe `data` row argues below.\n',
						'B.md': `${TABLE}\n# Later\n\nText.\n`,
					}),
				)[0].message,
			).toContain(
				'fix: the `data` row now lives in B.md § (top) — link ../B.md instead of "below"',
			);
		});
	});
});
