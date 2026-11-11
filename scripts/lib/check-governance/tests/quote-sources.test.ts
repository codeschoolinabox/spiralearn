import { describe, expect, it } from 'vitest';
import outlineDocuments from '../outline-documents.mjs';
import parseDocument from '../parse.mjs';
import checkQuoteSources from '../quote-sources.mjs';

function outline(files: Record<string, string>) {
	return outlineDocuments(
		Object.entries(files).map(([path, content]) =>
			parseDocument({ path, content }),
		),
	);
}

function check(
	working: Record<string, string>,
	baseline: Record<string, string> = working,
) {
	return checkQuoteSources(outline(working), outline(baseline));
}

function provenance(sectionText: string, quoteLine: string) {
	return {
		'DEV.md': `# Dev\n\n## Ruling provenance\n\n${sectionText}\n\n## Elsewhere\n\n${quoteLine}\n`,
	};
}

const STATES =
	'A ruling is recorded where the document states the rule, the body is its timestamp.';

const QUOTES =
	'Per [§ Ruling provenance](#ruling-provenance)\'s "the document states the rule, the body is its timestamp", rulings follow.';

function gateSection(quoteLine: string) {
	return {
		'A.md': `# A\n\n## X\n\nThe gate stands open now.\n\n## Y\n\n${quoteLine}\n`,
	};
}

describe('checkQuoteSources', () => {
	describe('zero', () => {
		it('no documents raise no finding', () => {
			expect(checkQuoteSources([], [])).toEqual([]);
		});

		it('a quote with no link beside it raises no quote-source', () => {
			expect(
				check(gateSection('He said "the gate stands closed tonight" again.')),
			).toEqual([]);
		});

		it('a quoted span of three words is no quote', () => {
			expect(
				check(gateSection('[§ X](#x)\'s "gate stands closed" rules.')),
			).toEqual([]);
		});
	});

	describe('one', () => {
		it('a quote its cited section still says raises no finding', () => {
			expect(check(provenance(STATES, QUOTES))).toEqual([]);
		});

		it('a quote its cited section no longer says is an error at the quote', () => {
			expect(
				check(
					provenance(
						'A ruling is recorded where the body is the timestamp.',
						QUOTES,
					),
				),
			).toEqual([
				{
					path: 'DEV.md',
					line: 9,
					check: 'quote-source',
					severity: 'error',
					message: expect.stringContaining(
						'quote "the document states the rule, the body is its timestamp" no longer appears in DEV.md § Ruling provenance — fix: ',
					),
				},
			]);
		});

		it('a quote joined by "says:" is judged, as README writes it', () => {
			expect(
				check(
					gateSection(
						'As [§ X](#x) says: "the gate stands closed tonight", we wait.',
					),
				).map((finding) => finding.check),
			).toEqual(['quote-source']);
		});
	});

	describe('many', () => {
		it('a source in a child section of the cited one is found', () => {
			expect(
				check({
					'A.md':
						'# A\n\n## X\n\nIntro text here.\n\n### X detail\n\nThe gate stands open every night.\n\n## Y\n\n[§ X](#x)\'s "the gate stands open every night" rules.\n',
				}),
			).toEqual([]);
		});

		it('words standing only in a sibling section are an error naming where they stand', () => {
			expect(
				check({
					'A.md':
						'# A\n\n## X\n\nIntro text here.\n\n## Z\n\nThe gate stands open every night.\n\n## Y\n\n[§ X](#x)\'s "the gate stands open every night" rules.\n',
				})[0].message,
			).toContain('fix: the phrase now lives in A.md § Z — cite #z');
		});

		it("of two tight links, the nearer is the quote's", () => {
			expect(
				check({
					'A.md':
						'# A\n\n## X\n\nThe gate stands open now.\n\n## W\n\nNothing else.\n\n## Y\n\n[§ X](#x) "the gate stands open now" in [§ W](#w).\n',
				}),
			).toEqual([]);
		});

		it("of two tight links at the same distance, the first is the quote's", () => {
			expect(
				check({
					'A.md':
						'# A\n\n## X\n\nThe gate stands open now.\n\n## W\n\nNothing else.\n\n## Y\n\n[§ X](#x) "the gate stands open now" [§ W](#w).\n',
				}),
			).toEqual([]);
		});

		it('a quote before its link is judged', () => {
			expect(
				check(
					gateSection(
						'Read "the gate stands closed tonight" in [§ X](#x) again.',
					),
				).map((finding) => finding.line),
			).toEqual([9]);
		});

		it('fragments split at an ellipsis are found in order', () => {
			expect(
				check({
					'A.md':
						'# A\n\n## X\n\nThe gate stands open every night.\n\n## Y\n\n[§ X](#x)\'s "the gate … every night" rules.\n',
				}),
			).toEqual([]);
		});

		it('fragments split at an ellipsis out of order are an error', () => {
			expect(
				check({
					'A.md':
						'# A\n\n## X\n\nThe gate stands open every night.\n\n## Y\n\n[§ X](#x)\'s "every night … the gate" rules.\n',
				}).map((finding) => finding.check),
			).toEqual(['quote-source']);
		});

		it('stale quotes are reported in the order the documents are given', () => {
			expect(
				check({
					'B.md':
						'# B\n\n## X\n\nNothing.\n\n## Y\n\n[§ X](#x)\'s "the gate stands closed tonight" holds.\n',
					'A.md':
						'# A\n\n## X\n\nNothing.\n\n## Y\n\n[§ X](#x)\'s "the gate stands closed tonight" holds.\n',
				}).map((finding) => finding.path),
			).toEqual(['B.md', 'A.md']);
		});
	});

	describe('boundaries', () => {
		it.each([
			["'s", '[§ X](#x)\'s "the gate stands closed tonight" rules.'],
			['’s', '[§ X](#x)’s "the gate stands closed tonight" rules.'],
			[
				'three connecting words',
				'[§ X](#x) as the wording "the gate stands closed tonight" rules.',
			],
			['no word at all', '[§ X](#x) "the gate stands closed tonight" rules.'],
		])('a gap of %s is tight', (_label, quoteLine) => {
			expect(
				check(gateSection(quoteLine)).map((finding) => finding.check),
			).toEqual(['quote-source']);
		});

		it.each([
			[
				'four connecting words',
				'[§ X](#x) as in the wording "the gate stands closed tonight" rules.',
			],
			[
				'a word that connects nothing',
				'[§ X](#x) and then "the gate stands closed tonight" rules.',
			],
			[
				'a sentence end',
				'See [§ X](#x). "The gate stands closed tonight" rules.',
			],
			[
				'another quote mark',
				'[§ X](#x) "a" "the gate stands closed tonight" rules.',
			],
		])('a gap holding %s is not tight', (_label, quoteLine) => {
			expect(check(gateSection(quoteLine))).toEqual([]);
		});

		it('a link inside the quote is not its link', () => {
			expect(
				check(
					gateSection('He said "see [§ X](#x) for the gate tonight" today.'),
				),
			).toEqual([]);
		});

		it.each([
			[
				'ending at its opening mark',
				'[§ X](#x)"the gate stands closed tonight" rules.',
			],
			[
				'starting at its closing mark',
				'"the gate stands closed tonight"[§ X](#x) rules.',
			],
		])('a link %s is beside the quote', (_label, quoteLine) => {
			expect(
				check(gateSection(quoteLine)).map((finding) => finding.check),
			).toEqual(['quote-source']);
		});

		it("words standing only in the next section's heading are not in the cited section", () => {
			expect(
				check({
					'A.md':
						'# A\n\n## X\n\nNothing.\n\n## The gate stands closed tonight\n\n[§ X](#x)\'s "the gate stands closed tonight" rules.\n',
				}).map((finding) => finding.check),
			).toEqual(['quote-source']);
		});

		it('a quote of exactly 90 characters is kept whole', () => {
			const quote =
				'the gate stands closed tonight and every other night of the week while the keepers slumber';
			expect(
				check({
					'A.md': `# A\n\n## X\n\nNothing.\n\n## Y\n\n[§ X](#x)'s "${quote}" rules.\n`,
				})[0].message,
			).toContain(`quote "${quote}" no longer appears`);
		});
	});

	describe('reading the text', () => {
		it("the nearer tight link is the quote's when it comes second", () => {
			expect(
				check({
					'A.md':
						'# A\n\n## X\n\nThe gate stands open now.\n\n## W\n\nNothing else.\n\n## Y\n\n[§ W](#w) in "the gate stands open now" [§ X](#x).\n',
				}),
			).toEqual([]);
		});

		it('a code span in the gap reads as spaces', () => {
			expect(
				check({
					'A.md':
						'# A\n\n## X\n\nThe gate stands open now.\n\n## Y\n\n[§ X](#x) `and` "the gate stands closed tonight" rules.\n',
				}).map((finding) => finding.check),
			).toEqual(['quote-source']);
		});

		it('a fragment is searched from just past the previous one, so overlapping fragments are an error', () => {
			expect(
				check({
					'A.md':
						'# A\n\n## X\n\nThe gate stands open.\n\n## Y\n\n[§ X](#x)\'s "the gate stands … gate stands open" rules.\n',
				}).map((finding) => finding.check),
			).toEqual(['quote-source']);
		});

		it('a quote past 90 characters is cut to 87 and …', () => {
			const quote =
				'the gate stands closed tonight and every other night of the week while the keepers sleep in the tower';
			expect(
				check({
					'A.md': `# A\n\n## X\n\nNothing.\n\n## Y\n\n[§ X](#x)'s "${quote}" rules.\n`,
				})[0].message,
			).toContain(`quote "${quote.slice(0, 87)}…" no longer appears`);
		});

		it('the haystack splits into sentences after a colon too', () => {
			expect(
				check({
					'A.md':
						'# A\n\n## X\n\nNothing here: the gate stands open now.\n\n## Y\n\n[§ X](#x)\'s "the gate stands closed now" rules.\n',
				})[0].message,
			).toContain('closest: "the gate stands open now."');
		});

		it('of two sentences sharing as many trigrams, the first is offered', () => {
			expect(
				check({
					'A.md':
						'# A\n\n## X\n\nThe gate stands firm. The gate stands tall.\n\n## Y\n\n[§ X](#x)\'s "the gate stands closed tonight" rules.\n',
				})[0].message,
			).toContain('gate stands firm."');
		});

		it('a quote in a child section citing its parent is a self-citation', () => {
			expect(
				check({
					'A.md':
						'# A\n\n## X\n\n### X1\n\nPer [§ X](#x)\'s "words only this block holds here", fine.\n',
				}),
			).toEqual([]);
		});

		it('the fix never names the quoting block itself', () => {
			expect(
				check({
					'A.md':
						'# A\n\n## X\n\nNothing.\n\n## Y\n\nThe gate stands open every night; [§ X](#x)\'s "the gate stands open every night" rules.\n',
				})[0].message,
			).toContain('fix: reword the quote, or restore its source');
		});

		it('quote-orphaned names the first lost baseline block that held it', () => {
			const quoting =
				'# A\n\nIt is "written prospectively in Phase 0" as a rule.\n';
			expect(
				check(
					{
						'B.md': '# B\n\n## One\n\nGone.\n',
						'C.md': '# C\n\n## Two\n\nGone too.\n',
						'A.md': quoting,
					},
					{
						'B.md':
							'# B\n\n## One\n\nIt was written prospectively in Phase 0 once.\n',
						'C.md':
							'# C\n\n## Two\n\nAlso written prospectively in Phase 0 here.\n',
						'A.md': quoting,
					},
				)[0].message,
			).toContain('stood unquoted in B.md § One');
		});

		it("a second quote on a stale quote's line keeps its orphan check", () => {
			const base = {
				'B.md':
					'# B\n\n## S\n\nThe format is written prospectively in Phase 0 by them.\n',
				'A.md':
					'# A\n\n## X\n\nNothing.\n\n## Y\n\n[§ X](#x)\'s "the gate stands closed tonight" and "written prospectively in Phase 0" too.\n',
			};
			expect(
				check(
					{ 'B.md': '# B\n\n## S\n\nGone.\n', 'A.md': base['A.md'] },
					base,
				).map((f) => f.check),
			).toEqual(['quote-source', 'quote-orphaned']);
		});

		it('the sentence sharing the most trigrams is offered, not the first sharing one', () => {
			expect(
				check({
					'A.md':
						'# A\n\n## X\n\nWe saw the gate stands firm. The gate stands closed every night.\n\n## Y\n\n[§ X](#x)\'s "the gate stands closed tonight" rules.\n',
				})[0].message,
			).toContain('closest: "the gate stands closed every night."');
		});

		it('a long quote sharing one trigram still gets a closest sentence', () => {
			expect(
				check({
					'A.md':
						'# A\n\n## X\n\nThe gate stands firm.\n\n## Y\n\n[§ X](#x)\'s "the gate stands closed tonight and every other night of the week while keepers sleep" rules.\n',
				})[0].message,
			).toContain('closest: "## x the gate stands firm."');
		});

		it('trigrams counted distinct (a repeated shared trigram counts once)', () => {
			expect(
				check({
					'A.md':
						'# A\n\n## X\n\nNow a b c and a b c here. Then a b c d q.\n\n## Y\n\n[§ X](#x)\'s "a b c d e" rules.\n',
				})[0].message,
			).toContain('closest: "then a b c d q."');
		});

		it('a connecting word in capitals still joins', () => {
			expect(
				check(
					gateSection('[§ X](#x) In "the gate stands closed tonight" rules.'),
				).map((f) => f.check),
			).toEqual(['quote-source']);
		});

		it('words the cited section holds inside its own quote are found', () => {
			expect(
				check({
					'A.md':
						'# A\n\n## X\n\nThe rule reads "the gate stands open now" today.\n\n## Y\n\n[§ X](#x)\'s "the gate stands open now" holds.\n',
				}),
			).toEqual([]);
		});

		it('a cited quote whose link is skipped is still orphan-checked', () => {
			const base = {
				'B.md':
					'# B\n\n## S\n\nThe format is written prospectively in Phase 0 by them.\n',
				'A.md':
					'# A\n\n[x](https://e.com)\'s "written prospectively in Phase 0" holds.\n',
			};
			expect(
				check(
					{ 'B.md': '# B\n\n## S\n\nGone.\n', 'A.md': base['A.md'] },
					base,
				).map((f) => f.check),
			).toEqual(['quote-orphaned']);
		});

		it('another block that only quotes the words is no new home', () => {
			expect(
				check({
					'A.md':
						'# A\n\n## X\n\nNothing.\n\n## Y\n\n[§ X](#x)\'s "the gate stands open every night" rules.\n',
					'C.md': '# C\n\nHe wrote "the gate stands open every night" once.\n',
				})[0].message,
			).toContain('fix: reword the quote');
		});

		it.each([
			'reads',
			'states',
			'calls',
			'puts',
			'from',
			'per',
			'see',
			'its',
			'phrase',
			'sentence',
			'words',
		])('%s joins', (word) => {
			expect(
				check(
					gateSection(
						`[§ X](#x) ${word} "the gate stands closed tonight" rules.`,
					),
				).map((f) => f.check),
			).toEqual(['quote-source']);
		});

		it.each(['(', ')', '[', ']', ',', '—', '–'])(
			'%s in the gap reads as a space',
			(mark) => {
				expect(
					check(
						gateSection(
							`[§ X](#x) ${mark} "the gate stands closed tonight" rules.`,
						),
					).map((f) => f.check),
				).toEqual(['quote-source']);
			},
		);

		it.each(['!', '?', ';'])('the haystack splits after %s', (mark) => {
			expect(
				check({
					'A.md': `# A\n\n## X\n\nNothing here${mark} the gate stands open now.\n\n## Y\n\n[§ X](#x)'s "the gate stands closed now" rules.\n`,
				})[0].message,
			).toContain('closest: "the gate stands open now."');
		});

		it('a nearer link joined by a word that connects nothing leaves the quote to the tight one', () => {
			expect(
				check(
					gateSection(
						'[§ X](#x) as the wording "the gate stands closed tonight" or [§ Y](#y).',
					),
				).map((finding) => finding.check),
			).toEqual(['quote-source']);
		});

		it('a dash between two connecting words parts them', () => {
			expect(
				check(
					gateSection(
						'[§ X](#x) as—the wording—"the gate stands closed tonight" rules.',
					),
				).map((finding) => finding.check),
			).toEqual(['quote-source']);
		});

		it('a trigram may span an ellipsis, the fragments joined by one space', () => {
			expect(
				check(
					gateSection('[§ X](#x)\'s "the gate … stands closed tonight" rules.'),
				)[0].message,
			).toContain('closest: "## x the gate stands open now."');
		});

		it('a trigram matches word for word, not by its letters run together', () => {
			expect(
				check({
					'A.md':
						'# A\n\n## X\n\nNote the gates tands here.\n\n## Y\n\n[§ X](#x)\'s "the gate stands closed tonight" rules.\n',
				})[0].message,
			).toContain('fix: reword the quote, or restore its source');
		});

		it('two words in common at the ends are no trigram', () => {
			expect(
				check({
					'A.md':
						'# A\n\n## X\n\nThe door is closed tonight\n\n## Y\n\n[§ X](#x)\'s "the gate stands closed tonight" rules.\n',
				})[0].message,
			).toContain('fix: reword the quote, or restore its source');
		});

		it('a quote in a message is trimmed, each whitespace run one space', () => {
			expect(
				check(
					gateSection(
						'[§ X](#x)\'s "  the gate  stands closed tonight " rules.',
					),
				)[0].message,
			).toContain('quote "the gate stands closed tonight" no longer appears');
		});
	});

	describe('interfaces', () => {
		it.each([
			['external', '[x](https://example.com/a)'],
			['outside the corpus', '[x](./Z.md#a)'],
			['to a dead fragment', '[x](#nope)'],
		])('a link %s is skipped', (_label, link) => {
			expect(
				check(gateSection(`${link}'s "the gate stands closed tonight" rules.`)),
			).toEqual([]);
		});

		it('a quote citing the section it sits in is skipped', () => {
			expect(
				check({
					'A.md':
						'# A\n\n## X\n\nPer [§ X](#x)\'s "words only this block holds here", fine.\n',
				}),
			).toEqual([]);
		});

		it('a quote citing its own whole document is skipped', () => {
			expect(
				check({
					'A.md':
						'# A\n\nThis [file](./A.md)\'s "words only this block holds here" stand.\n',
				}),
			).toEqual([]);
		});

		it('a whole-document citation is judged against every block of that document', () => {
			expect(
				check({
					'A.md':
						'# A\n\n[B](./B.md)\'s "the gate stands open every night" holds.\n',
					'B.md':
						'# B\n\n## One\n\nNothing.\n\n## Two\n\nThe gate stands open every night.\n',
				}),
			).toEqual([]);
		});

		it('a stale whole-document citation names the document as the cited place', () => {
			expect(
				check({
					'A.md':
						'# A\n\n[B](./B.md)\'s "the gate stands open every night" holds.\n',
					'B.md': '# B\n\nNothing.\n',
				})[0].message,
			).toContain('no longer appears in B.md — fix: ');
		});
	});

	describe('exceptions', () => {
		it("the fix is a link written from the quoting document's folder", () => {
			expect(
				check({
					'scripts/README.md':
						'# S\n\n[DEV § Old](../DEV.md#old)\'s "the gate stands open every night" rules.\n',
					'DEV.md': '# Dev\n\n## Old\n\nNothing left here.\n',
					'.claude/x.md':
						'# X\n\n## New\n\nThe gate stands open every night.\n',
				})[0].message,
			).toContain(
				'fix: the phrase now lives in .claude/x.md § New — cite ../.claude/x.md#new',
			);
		});

		it('words standing above every heading are cited by the document', () => {
			expect(
				check({
					'A.md':
						'# A\n\n## Old\n\nNothing left here.\n\n## Y\n\n[§ Old](#old)\'s "the gate stands open every night" rules.\n',
					'B.md': 'The gate stands open every night.\n',
				})[0].message,
			).toContain('fix: the phrase now lives in B.md § (top) — cite ./B.md');
		});

		it('with no block holding the words, the closest sentence of the cited place is offered', () => {
			expect(
				check(
					provenance(
						'A ruling is recorded where the body is the timestamp.',
						QUOTES,
					),
				)[0].message,
			).toContain(
				'fix: re-quote the cited section\'s current wording, closest: "## ruling provenance a ruling is recorded where the body is the timestamp."',
			);
		});

		it('with no sentence sharing three words in a row, the quote is to be reworded', () => {
			expect(
				check(provenance('Nothing of that kind stays.', QUOTES))[0].message,
			).toContain('fix: reword the quote, or restore its source');
		});
	});

	describe('simple', () => {
		const BASELINE = {
			'B.md':
				'# B\n\n## Sketch\n\nThe format is written prospectively in Phase 0 by the author.\n',
			'A.md': '# A\n\nIt is "written prospectively in Phase 0" as a rule.\n',
		};

		it('a quote whose unquoted source the change removed is advisory at the quote', () => {
			expect(
				check(
					{
						'B.md':
							'# B\n\n## Sketch\n\nThe format is drafted before any code by the author.\n',
						'A.md': BASELINE['A.md'],
					},
					BASELINE,
				),
			).toEqual([
				{
					path: 'A.md',
					line: 3,
					check: 'quote-orphaned',
					severity: 'advisory',
					message: expect.stringContaining(
						'quote "written prospectively in Phase 0" lost its source: at HEAD it stood unquoted in B.md § Sketch, and nothing in the working corpus says it now — fix: ',
					),
				},
			]);
		});

		it('a quote whose source is unchanged raises no finding', () => {
			expect(check(BASELINE, BASELINE)).toEqual([]);
		});

		it('a quote whose source moved to another document raises no finding', () => {
			expect(
				check(
					{
						'B.md': '# B\n\n## Sketch\n\nThe format moved.\n',
						'C.md':
							'# C\n\nThe format is written prospectively in Phase 0 by the author.\n',
						'A.md': BASELINE['A.md'],
					},
					BASELINE,
				),
			).toEqual([]);
		});

		it('a quote whose reworded source still says it raises no finding', () => {
			expect(
				check(
					{
						'B.md':
							'# B\n\n## Sketch\n\nThe format is still written prospectively in Phase 0.\n',
						'A.md': BASELINE['A.md'],
					},
					BASELINE,
				),
			).toEqual([]);
		});

		it('a source the change only quoted still counts as lost', () => {
			expect(
				check(
					{
						'B.md':
							'# B\n\n## Sketch\n\nThe format is "written prospectively in Phase 0" no more.\n',
						'A.md': BASELINE['A.md'],
					},
					BASELINE,
				).map((finding) => finding.path),
			).toEqual(['B.md', 'A.md']);
		});

		it('a quote never sourced in the baseline raises no finding', () => {
			expect(
				check(
					{ 'A.md': BASELINE['A.md'] },
					{ 'A.md': BASELINE['A.md'], 'B.md': '# B\n\nUnrelated text.\n' },
				),
			).toEqual([]);
		});

		it('a quote both stale and orphaned raises only its quote-source error', () => {
			expect(
				check(
					{
						'DEV.md': '# Dev\n\n## Old\n\nNothing left here at all.\n',
						'A.md':
							'# A\n\n[DEV § Old](./DEV.md#old)\'s "the gate stands open every night" rules.\n',
					},
					{
						'DEV.md': '# Dev\n\n## Old\n\nThe gate stands open every night.\n',
						'A.md':
							'# A\n\n[DEV § Old](./DEV.md#old)\'s "the gate stands open every night" rules.\n',
					},
				).map((finding) => finding.check),
			).toEqual(['quote-source']);
		});
	});
});
