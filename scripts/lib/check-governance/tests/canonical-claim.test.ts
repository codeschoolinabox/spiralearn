import { describe, expect, it } from 'vitest';
import checkCanonicalClaims from '../canonical-claim.mjs';
import outlineDocuments from '../outline-documents.mjs';
import parseDocument from '../parse.mjs';

function outline(files: Record<string, string>) {
	return outlineDocuments(
		Object.entries(files).map(([path, content]) =>
			parseDocument({ path, content }),
		),
	);
}

const STUB_PLACE = '# A\n\n## Rule\n\nMoved to [the rule](./B.md#rule).\n';

const HOME = '# B\n\n## Rule\n\nThe rule is stated here in full words.\n';

const DEV =
	'# Dev\n\n## 0.2. The twin — and the twin ask that settles it\n\nThe twin ask is argued in [HUMANS.md § phase-0](./HUMANS.md#phase-0).\n\n## Elsewhere\n\nThis choice is argued where the twin ask is stated.\n';

const HUMANS =
	'# Humans\n\n## phase-0\n\nThe twin ask exists because a learner holds a twin.\n';

function claimFindings(claim: string) {
	return checkCanonicalClaims(
		outline({ 'A.md': STUB_PLACE, 'B.md': HOME, 'C.md': `# C\n\n${claim}\n` }),
	);
}

describe('checkCanonicalClaims', () => {
	describe('zero', () => {
		it('no documents raise no finding', () => {
			expect(checkCanonicalClaims([])).toEqual([]);
		});

		it('a link after no claim phrase raises no finding', () => {
			expect(
				claimFindings('The rule is set out in [A § Rule](./A.md#rule).'),
			).toEqual([]);
		});
	});

	describe('one', () => {
		it("a claim by link whose place is a stub is advisory at the link, its fix the stub's link", () => {
			expect(
				claimFindings('The rule is argued in [A § Rule](./A.md#rule).'),
			).toEqual([
				{
					path: 'C.md',
					line: 3,
					check: 'canonical-claim',
					severity: 'advisory',
					message: expect.stringContaining('fix: point at ./B.md#rule'),
				},
			]);
		});

		it('its message names the claim and the place as a stub', () => {
			expect(
				claimFindings('The rule is argued in [A § Rule](./A.md#rule).')[0]
					.message,
			).toContain(
				'argued in [A § Rule](./A.md#rule): the place it names (A.md § Rule) is a forwarding stub',
			);
		});

		it('a claim by heading whose place forwards with the same phrase is reported', () => {
			expect(
				checkCanonicalClaims(outline({ 'DEV.md': DEV, 'HUMANS.md': HUMANS })),
			).toEqual([
				{
					path: 'DEV.md',
					line: 9,
					check: 'canonical-claim',
					severity: 'advisory',
					message: expect.stringContaining('fix: point at ./HUMANS.md#phase-0'),
				},
			]);
		});

		it("its message names the claim's words, the place and how it forwards", () => {
			expect(
				checkCanonicalClaims(outline({ 'DEV.md': DEV, 'HUMANS.md': HUMANS }))[0]
					.message,
			).toContain(
				'argued where the twin ask is stated: the place it names (DEV.md § 0.2. The twin — and the twin ask that settles it) forwards it: "argued in [HUMANS.md § phase-0]"',
			);
		});
	});

	describe('many', () => {
		it.each([
			['argued in'],
			['stated once in'],
			['stated once, in'],
			['stated once at'],
			['stated once, at'],
			['lives in'],
			['live in'],
			['canonical in'],
			['source of truth is'],
			['ARGUED IN'],
		])('the phrase "%s" makes a claim', (phrase) => {
			expect(
				claimFindings(`The rule ${phrase} [A § Rule](./A.md#rule).`).map(
					(finding) => finding.line,
				),
			).toEqual([3]);
		});

		it.each([
			['argued in'],
			['stated once in'],
			['lives in'],
			['canonical in'],
			['source of truth is'],
		])('the first form "%s" opens the subject', (phrase) => {
			expect(
				claimFindings(`The rule ${phrase} [A § Rule](./A.md#rule).`)[0].message,
			).toContain(`${phrase} [A § Rule](./A.md#rule): `);
		});

		it.each([
			['argued  in'],
			['stated  once,  at'],
			['lives  in'],
			['canonical  in'],
			['source  of  truth  is'],
		])(
			'the phrase "%s", two spaces between its words and before the link, makes a claim',
			(phrase) => {
				expect(
					claimFindings(`The rule ${phrase}  [A § Rule](./A.md#rule).`).map(
						(finding) => finding.line,
					),
				).toEqual([3]);
			},
		);

		it.each([
			['argued in'],
			['stated once in'],
			['lives in'],
			['canonical in'],
			['source of truth is'],
		])(
			'the phrase "%s" with words between it and the link makes no claim',
			(phrase) => {
				expect(
					claimFindings(
						`The rule ${phrase} full here, see [A § Rule](./A.md#rule).`,
					),
				).toEqual([]);
			},
		);

		it.each([
			['stated once, at', 'stated once in'],
			['live in', 'lives in'],
		])('the form "%s" is written as "%s" in the message', (form, first) => {
			expect(
				claimFindings(`The rule ${form} [A § Rule](./A.md#rule).`)[0].message,
			).toContain(`${first} [A § Rule](./A.md#rule): `);
		});

		it('a place with two forwards with the same phrase is reported with the first', () => {
			expect(
				checkCanonicalClaims(
					outline({
						'A.md':
							'# A\n\n## Rule\n\nThe rule text is argued in [first](./B.md#rule) and argued in [second](./B.md#rule) here.\n',
						'B.md': HOME,
						'C.md': '# C\n\nThe rule is argued in [A § Rule](./A.md#rule).\n',
					}),
				).map((finding) => finding.message),
			).toEqual([expect.stringContaining('forwards it: "argued in [first]"')]);
		});

		it('a claim by heading and a claim by link in one block come by offset', () => {
			expect(
				checkCanonicalClaims(
					outline({
						'DEV.md': DEV,
						'HUMANS.md': HUMANS,
						'A.md': STUB_PLACE,
						'B.md': HOME,
						'C.md':
							'# C\n\nIt is argued where the twin ask is stated, and the rule lives in [A § Rule](./A.md#rule).\n',
					}),
				)
					.filter((finding) => finding.path === 'C.md')
					.map((finding) => finding.message.slice(0, 12)),
			).toEqual(['argued where', 'lives in [A ']);
		});
	});

	describe('boundaries', () => {
		it("the fix is written from the claiming document's folder", () => {
			expect(
				checkCanonicalClaims(
					outline({
						'DEV.md': DEV,
						'HUMANS.md': HUMANS,
						'scripts/README.md':
							'# Scripts\n\nThe dial is argued where the twin ask is stated.\n',
					}),
				).find((finding) => finding.path === 'scripts/README.md')?.message,
			).toContain('fix: point at ../HUMANS.md#phase-0');
		});

		it('a claim by heading with stated is judged against stated once in, not argued in', () => {
			expect(
				checkCanonicalClaims(
					outline({
						'DEV.md': DEV,
						'HUMANS.md': HUMANS,
						'C.md': '# C\n\nIt is stated where the twin ask is defined.\n',
					}),
				).filter((finding) => finding.path === 'C.md'),
			).toEqual([]);
		});

		it('a place forwarding with another phrase raises no finding', () => {
			expect(
				checkCanonicalClaims(
					outline({
						'A.md':
							'# A\n\n## Rule\n\nThe full rule text stands as see [B § Rule](./B.md#rule) here.\n',
						'B.md': HOME,
						'C.md': '# C\n\nThe rule is argued in [A § Rule](./A.md#rule).\n',
					}),
				),
			).toEqual([]);
		});

		it('a forward in a child section of the place raises no finding', () => {
			expect(
				checkCanonicalClaims(
					outline({
						'A.md':
							'# A\n\n## Rule\n\nThe rule text stands here.\n\n### Detail\n\nThe detail lives in [B § Rule](./B.md#rule).\n',
						'B.md': HOME,
						'C.md': '# C\n\nThe rule is argued in [A § Rule](./A.md#rule).\n',
					}),
				),
			).toEqual([]);
		});

		it("a link in the heading of the place's child section is not in its own text", () => {
			expect(
				checkCanonicalClaims(
					outline({
						'A.md':
							'# A\n\n## Rule\n\nThe rule text stands here.\n\n### Detail, argued in [B § Rule](./B.md#rule)\n\nThe detail stands here.\n',
						'B.md': HOME,
						'C.md': '# C\n\nThe rule is argued in [A § Rule](./A.md#rule).\n',
					}),
				),
			).toEqual([]);
		});

		it('a subject of exactly ninety characters is not cut', () => {
			expect(
				checkCanonicalClaims(
					outline({
						'A.md':
							'# The very long and winding gate rule of each commit made here today\n\nMoved to [x](./B.md#rule).\n',
						'B.md': HOME,
						'C.md':
							'It is argued where the very long and winding gate rule of each commit made here today is set out.\n',
					}),
				)[0].message,
			).toContain(
				'argued where the very long and winding gate rule of each commit made here today is set out: the place',
			);
		});

		it('a phrase inside a longer word makes no claim', () => {
			expect(
				claimFindings('The rule is reargued in [A § Rule](./A.md#rule).'),
			).toEqual([]);
		});

		it('a phrase after a non-ASCII letter makes no claim', () => {
			expect(
				claimFindings('The rule is éargued in [A § Rule](./A.md#rule).'),
			).toEqual([]);
		});

		it('a phrase directly before the link, with no whitespace, makes a claim', () => {
			expect(
				claimFindings('The rule is argued in[A § Rule](./A.md#rule).').map(
					(finding) => finding.line,
				),
			).toEqual([3]);
		});

		it('a phrase inside a code span makes no claim', () => {
			expect(
				claimFindings('The rule is `argued in` [A § Rule](./A.md#rule).'),
			).toEqual([]);
		});
	});

	describe('reading the text', () => {
		function headingClaim(heading: string, claim: string) {
			return checkCanonicalClaims(
				outline({
					'A.md': `# ${heading}\n\nMoved to [x](./B.md#rule).\n`,
					'B.md': HOME,
					'C.md': `${claim}\n`,
				}),
			);
		}

		it("a forward in a child section with the claim's own phrase raises no finding", () => {
			expect(
				checkCanonicalClaims(
					outline({
						'A.md':
							'# A\n\n## Rule\n\nThe rule text stands here.\n\n### Detail\n\nThe detail is argued in [B § Rule](./B.md#rule).\n',
						'B.md': HOME,
						'C.md': '# C\n\nThe rule is argued in [A § Rule](./A.md#rule).\n',
					}),
				).filter((finding) => finding.path === 'C.md'),
			).toEqual([]);
		});

		it("the place's heading line is not its own text", () => {
			expect(
				checkCanonicalClaims(
					outline({
						'A.md':
							'# A\n\n## Gate rule, argued in [B § Rule](./B.md#rule)\n\nThe rule text stands here in full words.\n',
						'B.md': HOME,
						'C.md': 'It is argued where the gate rule is stated.\n',
					}),
				),
			).toEqual([]);
		});

		it('a code span between the phrase and the link reads as whitespace', () => {
			expect(
				claimFindings('The rule is argued in `x` [A § Rule](./A.md#rule).')
					.length,
			).toBe(1);
		});

		it.each([
			['The gate rule', 'It is argued where the gate rule is stated.'],
			['The gate rule', 'It is argued where the gate rule is defined.'],
			['The gate rule', 'It is argued where the gate rule is given.'],
			['The gate rules', 'It is argued where the gate rules are set out.'],
		])('a claim by heading names %s by "%s"', (heading, claim) => {
			expect(headingClaim(heading, claim).length).toBe(1);
		});

		it('the noun phrase is normalized before it is looked for', () => {
			expect(
				headingClaim(
					'The gate rule',
					'It is argued where the Gate Rule is set out.',
				).length,
			).toBe(1);
		});

		it('a letter directly before the noun phrase in the heading names no place', () => {
			expect(
				headingClaim(
					'The regate rule',
					'It is argued where the gate rule is set out.',
				),
			).toEqual([]);
		});

		it('the noun phrase must stand bounded in the heading', () => {
			expect(
				headingClaim(
					'The gate rules',
					'It is argued where the gate rule is set out.',
				),
			).toEqual([]);
		});

		it('the noun phrase is read from the text, code spans kept', () => {
			expect(
				headingClaim(
					'The gate `x` rule',
					'It is argued where the gate `x` rule is set out.',
				).length,
			).toBe(1);
		});

		it('the subject is read from the text, code spans kept', () => {
			expect(
				headingClaim(
					'The gate `x` rule',
					'It is argued where the gate `x` rule is set out.',
				)[0].message,
			).toContain(
				'argued where the gate `x` rule is set out: the place it names',
			);
		});

		it('a subject past ninety characters is cut to eighty-seven and an ellipsis', () => {
			expect(
				headingClaim(
					'The very long and winding gate rule of every single commit made here today',
					'It is argued where the very long and winding gate rule of every single commit made here today is set out.',
				)[0].message,
			).toContain(
				'argued where the very long and winding gate rule of every single commit made here today…: the place',
			);
		});

		it('a noun phrase opening with a code span is read with its words', () => {
			expect(
				headingClaim(
					'The `gate` rule',
					'It is argued where the `gate` rule is set out.',
				).length,
			).toBe(1);
		});

		it("a noun phrase that is one code span ends at the first is or are, read as the span's word", () => {
			expect(
				headingClaim(
					'The gate',
					'It is argued where the `gate` is stated, and the rule is given.',
				).length,
			).toBe(1);
		});

		it('two spaces inside set out still end a claim by heading', () => {
			expect(
				headingClaim(
					'The gate rule',
					'It is argued where the gate rule is set  out.',
				).length,
			).toBe(1);
		});

		it('a whitespace run in a claim by heading reads as one space in its subject', () => {
			expect(
				headingClaim(
					'The gate rule',
					'It is argued where the gate rule is set  out.',
				)[0].message,
			).toContain('argued where the gate rule is set out: the place');
		});

		it('two spaces between the words of a claim by heading still make a claim', () => {
			expect(
				headingClaim(
					'The gate rule',
					'It is argued  where  the  gate rule  is  set out.',
				).length,
			).toBe(1);
		});

		it('a claim with stated is judged against a place saying stated once, at', () => {
			expect(
				checkCanonicalClaims(
					outline({
						'A.md':
							'# The gate rule\n\nThe gate rule text is stated once, at [B § Rule](./B.md#rule) in full.\n',
						'B.md': HOME,
						'C.md': 'It is stated where the gate rule is defined.\n',
					}),
				)[0].message,
			).toContain(
				'forwards it: "stated once in [B § Rule]" — fix: point at ./B.md#rule',
			);
		});

		it('a claim by lives in is judged against a place saying live in', () => {
			expect(
				checkCanonicalClaims(
					outline({
						'A.md':
							'# A\n\n## Rule\n\nThe rules here live in [B § Rule](./B.md#rule) and nowhere else.\n',
						'B.md': HOME,
						'C.md': '# C\n\nThe rule lives in [A § Rule](./A.md#rule).\n',
					}),
				)[0].message,
			).toContain('forwards it: "lives in [B § Rule]"');
		});

		it('a place whose own text points the same phrase at itself raises no finding', () => {
			expect(
				checkCanonicalClaims(
					outline({
						'A.md':
							'# A\n\n## Rule\n\nThe rule is argued in [§ Rule](#rule) here and now.\n',
						'C.md': '# C\n\nThe rule is argued in [A § Rule](./A.md#rule).\n',
					}),
				),
			).toEqual([]);
		});

		it('a place whose own text points the same phrase at itself by path raises no finding', () => {
			expect(
				checkCanonicalClaims(
					outline({
						'A.md':
							'# A\n\n## Rule\n\nThe rule is argued in [§ Rule](./A.md#rule) here and now.\n',
						'C.md': '# C\n\nThe rule is argued in [A § Rule](./A.md#rule).\n',
					}),
				),
			).toEqual([]);
		});

		it('a place whose own text forwards to a sibling section of its own document is reported', () => {
			expect(
				checkCanonicalClaims(
					outline({
						'A.md':
							'# A\n\n## Rule\n\nThe rule text is argued in [§ Other](#other) here and now.\n\n## Other\n\nThe other text stands here in full words.\n',
						'C.md': '# C\n\nThe rule is argued in [A § Rule](./A.md#rule).\n',
					}),
				).map((finding) => finding.message),
			).toEqual([
				expect.stringContaining(
					'forwards it: "argued in [§ Other]" — fix: point at ./A.md#other',
				),
			]);
		});

		it('two claims by heading in one block are both reported', () => {
			expect(
				checkCanonicalClaims(
					outline({
						'A.md': '# The gate rule\n\nMoved to [x](./B.md#rule).\n',
						'B.md': HOME,
						'DEV.md': DEV,
						'HUMANS.md': HUMANS,
						'C.md':
							'It is argued where the gate rule is stated, and argued where the twin ask is defined.\n',
					}),
				).filter((finding) => finding.path === 'C.md').length,
			).toBe(2);
		});

		it('two claims by link in one block are both reported', () => {
			expect(
				claimFindings(
					'The rule is argued in [A § Rule](./A.md#rule) and lives in [A § Rule](./A.md#rule).',
				).length,
			).toBe(2);
		});

		it("a claim by heading on a paragraph's second line is reported at that line", () => {
			expect(
				headingClaim(
					'The gate rule',
					'First line of words.\nIt is argued where the gate rule is set out.',
				)[0].line,
			).toBe(2);
		});

		it("a claim by link on a paragraph's second line is reported at that line", () => {
			expect(
				claimFindings(
					'The rule text here.\nIt is argued in [A § Rule](./A.md#rule).',
				)[0].line,
			).toBe(4);
		});
	});

	describe('interfaces', () => {
		it('a claim by link to a whole document is skipped', () => {
			expect(claimFindings('The rule is argued in [A](./A.md).')).toEqual([]);
		});

		it.each([
			['a dead fragment', './A.md#nope'],
			['a document outside the corpus', './Z.md#rule'],
			['an external target', 'https://example.com/a#rule'],
		])('a claim by link to %s is skipped', (_label, target) => {
			expect(claimFindings(`The rule is argued in [x](${target}).`)).toEqual(
				[],
			);
		});

		it("a place forwarding to an external link gives the fix as that link's target as written", () => {
			expect(
				checkCanonicalClaims(
					outline({
						'A.md':
							'# A\n\n## Rule\n\nThe rule text is argued in [x](https://example.com/rule) here and now.\n',
						'C.md': '# C\n\nThe rule is argued in [A § Rule](./A.md#rule).\n',
					}),
				).map((finding) => finding.message),
			).toEqual([
				expect.stringContaining(
					'forwards it: "argued in [x]" — fix: point at https://example.com/rule',
				),
			]);
		});

		it("a stub whose link lands on another stub gives the fix as the first stub's link", () => {
			expect(
				checkCanonicalClaims(
					outline({
						'A.md': '# A\n\n## Rule\n\nMoved to [the rule](./D.md#rule).\n',
						'D.md': '# D\n\n## Rule\n\nMoved to [the rule](./B.md#rule).\n',
						'B.md': HOME,
						'C.md': '# C\n\nThe rule is argued in [A § Rule](./A.md#rule).\n',
					}),
				).map((finding) => finding.message),
			).toEqual([expect.stringContaining('fix: point at ./D.md#rule')]);
		});

		it("a stub whose link is external gives the fix as that link's target as written", () => {
			expect(
				checkCanonicalClaims(
					outline({
						'A.md':
							'# A\n\n## Rule\n\nMoved to [the rule](https://example.com/rule).\n',
						'C.md': '# C\n\nThe rule is argued in [A § Rule](./A.md#rule).\n',
					}),
				)[0].message,
			).toContain('fix: point at https://example.com/rule');
		});

		it('a claim by heading whose phrase names no heading is skipped', () => {
			expect(
				checkCanonicalClaims(
					outline({
						'A.md': STUB_PLACE,
						'B.md': HOME,
						'C.md': 'It is argued where the unicorn gate is stated.\n',
					}),
				),
			).toEqual([]);
		});

		it('a claim by heading whose phrase names two headings is skipped', () => {
			expect(
				checkCanonicalClaims(
					outline({
						'A.md': '# Twin ask one\n\nMoved to [x](./B.md#rule).\n',
						'D.md': '# Twin ask two\n\nMoved to [x](./B.md#rule).\n',
						'B.md': HOME,
						'C.md': 'It is argued where the twin ask is stated.\n',
					}),
				),
			).toEqual([]);
		});

		it('a claim by heading whose phrase is empty once normalized is skipped', () => {
			expect(
				checkCanonicalClaims(
					outline({
						'A.md': '# Rule — gate\n\nMoved to [x](./B.md).\n',
						'B.md': 'The text of B stands here.\n',
						'C.md': 'It is argued where the ** is stated.\n',
					}),
				),
			).toEqual([]);
		});
	});

	describe('simple', () => {
		it("a claim by heading whose place is a stub is reported with the stub's link", () => {
			expect(
				checkCanonicalClaims(
					outline({
						'A.md': '# The gate rule\n\nMoved to [x](./B.md#rule).\n',
						'B.md': HOME,
						'C.md': 'It is argued where the gate rule is set out.\n',
					}),
				),
			).toEqual([
				{
					path: 'C.md',
					line: 1,
					check: 'canonical-claim',
					severity: 'advisory',
					message: expect.stringContaining(
						'(A.md § The gate rule) is a forwarding stub — fix: point at ./B.md#rule',
					),
				},
			]);
		});
	});
});
