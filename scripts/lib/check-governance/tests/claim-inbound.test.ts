import { describe, expect, it } from 'vitest';
import listClaimInbound from '../claim-inbound.mjs';
import outlineDocuments from '../outline-documents.mjs';
import parseDocument from '../parse.mjs';

function outline(files: Record<string, string>) {
	return outlineDocuments(
		Object.entries(files).map(([path, content]) =>
			parseDocument({ path, content }),
		),
	);
}

const GATE_BEFORE = '# A\n\n## Gate\n\nThe gate runs on every commit.\n';

const GATE_AFTER = '# A\n\n## Gate\n\nThe gate runs only on a push.\n';

function claimsAfterRewrite(claimLine: string) {
	return listClaimInbound(
		outline({ 'A.md': GATE_AFTER, 'B.md': `# B\n\n${claimLine}\n` }),
		outline({ 'A.md': GATE_BEFORE, 'B.md': `# B\n\n${claimLine}\n` }),
	);
}

describe('listClaimInbound', () => {
	describe('zero', () => {
		it('no documents list nothing', () => {
			expect(listClaimInbound([], [])).toEqual([]);
		});

		it('a claim about a section the change left alone is not listed', () => {
			const files = {
				'A.md': GATE_BEFORE,
				'B.md': "# B\n\n[A § Gate](./A.md#gate)'s rule binds every author.\n",
			};
			expect(listClaimInbound(outline(files), outline(files))).toEqual([]);
		});
	});

	describe('one', () => {
		it('a claim about a rewritten section is advisory at its link', () => {
			expect(
				claimsAfterRewrite(
					"[A § Gate](./A.md#gate)'s rule binds every author.",
				),
			).toEqual([
				{
					path: 'B.md',
					line: 3,
					check: 'claim-inbound',
					severity: 'advisory',
					message:
						'"[A § Gate](./A.md#gate)\'s rule binds every author." claims something of A.md#gate, which this change rewrote; it now opens: "## gate the gate runs only on a push.…" — re-read the claim against the section as it now reads',
				},
			]);
		});

		it('a plain link to a rewritten section is no claim', () => {
			expect(
				claimsAfterRewrite('See [A § Gate](./A.md#gate) for more.'),
			).toEqual([]);
		});
	});

	describe('many', () => {
		it.each([
			["'s", "[A § Gate](./A.md#gate)'s rule binds."],
			['’s', '[A § Gate](./A.md#gate)’s rule binds.'],
			['says', '[A § Gate](./A.md#gate) says the rule binds.'],
			['puts', '[A § Gate](./A.md#gate) puts it so.'],
			['below', '[A § Gate](./A.md#gate) below holds it.'],
			['argued in', 'The rule is argued in [A § Gate](./A.md#gate).'],
			['stated, in', 'The rule is stated, in [A § Gate](./A.md#gate).'],
			['stated once at', 'The rule is stated once at [A § Gate](./A.md#gate).'],
			['kept by', 'The rule is kept by [A § Gate](./A.md#gate).'],
			['per', 'The rule holds per [A § Gate](./A.md#gate).'],
			['as', 'The rule holds, as [A § Gate](./A.md#gate) for it.'],
			['Argued in, in capitals', 'Argued in [A § Gate](./A.md#gate).'],
			['canonical in', 'The rule is canonical in [A § Gate](./A.md#gate).'],
			[
				'stated once at, two spaces between',
				'The rule is stated  once at [A § Gate](./A.md#gate).',
			],
			['lives in', 'The rule lives in [A § Gate](./A.md#gate).'],
			['live at', 'The rules live at [A § Gate](./A.md#gate).'],
			['defined in', 'The rule is defined in [A § Gate](./A.md#gate).'],
			['recorded in', 'The rule is recorded in [A § Gate](./A.md#gate).'],
			['listed in', 'The rule is listed in [A § Gate](./A.md#gate).'],
			['named in', 'The rule is named in [A § Gate](./A.md#gate).'],
			['carried by', 'The rule is carried by [A § Gate](./A.md#gate).'],
			['states', '[A § Gate](./A.md#gate) states the rule.'],
			['requires', '[A § Gate](./A.md#gate) requires the rule.'],
			['names', '[A § Gate](./A.md#gate) names the rule.'],
			['lists', '[A § Gate](./A.md#gate) lists the rule.'],
			['carries', '[A § Gate](./A.md#gate) carries the rule.'],
			['holds', '[A § Gate](./A.md#gate) holds the rule.'],
			['argues', '[A § Gate](./A.md#gate) argues the rule.'],
			['defines', '[A § Gate](./A.md#gate) defines the rule.'],
			['rules', '[A § Gate](./A.md#gate) rules on it.'],
			['calls', '[A § Gate](./A.md#gate) calls it so.'],
			['above', '[A § Gate](./A.md#gate) above holds it.'],
			['says after a code span', '[A § Gate](./A.md#gate) `x` says so.'],
		])('a link with %s makes a claim', (_label, claimLine) => {
			expect(claimsAfterRewrite(claimLine).length).toBe(1);
		});

		it('lists the claims of one change, and only them', () => {
			expect(
				claimsAfterRewrite(
					"[A § Gate](./A.md#gate)'s rule binds.\n\nSee [A § Gate](./A.md#gate) for more.\n\nIt is argued in [A § Gate](./A.md#gate).\n\nRead [A](./A.md) again.\n\nPer [A § Gate](./A.md#gate), yes.",
				).map((finding) => finding.line),
			).toEqual([3, 7, 11]);
		});

		it('a link with stated once, in makes a claim', () => {
			expect(
				claimsAfterRewrite(
					'The rule is stated once, in [A § Gate](./A.md#gate).',
				).length,
			).toBe(1);
		});
	});

	describe('boundaries', () => {
		it('a quoted span starting five characters after the link makes a claim', () => {
			expect(
				claimsAfterRewrite('[A § Gate](./A.md#gate) wor "the gate runs" now.')
					.length,
			).toBe(1);
		});

		it('a quoted span starting six characters after the link makes none', () => {
			expect(
				claimsAfterRewrite('[A § Gate](./A.md#gate) word "the gate runs" now.'),
			).toEqual([]);
		});

		it('a quoted span ending just before the link makes a claim', () => {
			expect(
				claimsAfterRewrite('"the gate runs" [A § Gate](./A.md#gate) now.')
					.length,
			).toBe(1);
		});

		it('a claim word inside a longer word is none', () => {
			expect(
				claimsAfterRewrite('It is reargued in [A § Gate](./A.md#gate) now.'),
			).toEqual([]);
		});

		it("'s followed by a letter is no claim", () => {
			expect(claimsAfterRewrite("[A § Gate](./A.md#gate)'site holds.")).toEqual(
				[],
			);
		});

		it('a quoted span ending five characters before the link makes a claim', () => {
			expect(
				claimsAfterRewrite('"the gate runs" wor [A § Gate](./A.md#gate) now.')
					.length,
			).toBe(1);
		});

		it.each([
			['six', '"the gate runs" word [A § Gate](./A.md#gate) now.'],
			['seven', '"the gate runs" words [A § Gate](./A.md#gate) now.'],
		])(
			'a quoted span ending %s characters before the link makes none',
			(_distance, claimLine) => {
				expect(claimsAfterRewrite(claimLine)).toEqual([]);
			},
		);

		it.each([
			['a digit', "[A § Gate](./A.md#gate)'s2 rule binds."],
			['an underscore', "[A § Gate](./A.md#gate)'s_rule binds."],
		])("'s followed by %s is no claim", (_label, claimLine) => {
			expect(claimsAfterRewrite(claimLine)).toEqual([]);
		});

		it.each([
			['says after it', '[A § Gate](./A.md#gate)says so.'],
			['in before it', 'The rule is argued in[A § Gate](./A.md#gate).'],
			['per before it', 'The rule holds per[A § Gate](./A.md#gate).'],
		])(
			'a claim word directly against the link makes a claim: %s',
			(_label, claimLine) => {
				expect(claimsAfterRewrite(claimLine).length).toBe(1);
			},
		);

		it("the opening is the first 160 characters of the section's own text", () => {
			expect(
				listClaimInbound(
					outline({
						'A.md':
							"# A\n\n## Gate\n\nThe gate runs only on a push, and it reads every changed document of the corpus against its baseline before the push goes out, so that a stale pointer never leaves the author's machine unread.\n",
						'B.md': "# B\n\n[A § Gate](./A.md#gate)'s rule binds.\n",
					}),
					outline({
						'A.md': GATE_BEFORE,
						'B.md': "# B\n\n[A § Gate](./A.md#gate)'s rule binds.\n",
					}),
				)[0].message,
			).toContain(
				'it now opens: "## gate the gate runs only on a push, and it reads every changed document of the corpus against its baseline before the push goes out, so that a stale pointer n…"',
			);
		});

		it("the excerpt opens with … at 50 characters before the link's start when more stand there", () => {
			expect(
				claimsAfterRewrite(
					'Every author reads the gate rule once more before each push, per [A § Gate](./A.md#gate).',
				)[0].message,
			).toContain(
				'"…ads the gate rule once more before each push, per [A § Gate](./A.md#gate)." claims',
			);
		});

		it("the excerpt closes with … at 70 characters from the link's start when more stand there", () => {
			expect(
				claimsAfterRewrite(
					"[A § Gate](./A.md#gate)'s rule binds every author of every change, before each push and after it.",
				)[0].message,
			).toContain(
				'"[A § Gate](./A.md#gate)\'s rule binds every author of every change, bef…" claims',
			);
		});

		it.each([
			['has before it', 'The rule has [A § Gate](./A.md#gate) now.'],
			['paper before it', 'It is in the paper [A § Gate](./A.md#gate) now.'],
			['callsite after it', '[A § Gate](./A.md#gate) callsite holds.'],
			['aboveboard after it', '[A § Gate](./A.md#gate) aboveboard, it is.'],
		])('a claim word inside a longer word is none: %s', (_label, claimLine) => {
			expect(claimsAfterRewrite(claimLine)).toEqual([]);
		});

		it.each([
			['éargued in before it', 'It is éargued in [A § Gate](./A.md#gate) now.'],
			["'sé after it", "[A § Gate](./A.md#gate)'sé holds."],
		])(
			'a claim word against a letter outside ASCII is none: %s',
			(_label, claimLine) => {
				expect(claimsAfterRewrite(claimLine)).toEqual([]);
			},
		);

		it('a comma after argued, before in, makes no claim', () => {
			expect(
				claimsAfterRewrite('The rule is argued, in [A § Gate](./A.md#gate).'),
			).toEqual([]);
		});

		it("'s after whitespace following the link is no claim", () => {
			expect(
				claimsAfterRewrite("[A § Gate](./A.md#gate) 's rule binds."),
			).toEqual([]);
		});

		it("the excerpt has no closing … when the text ends exactly 70 characters from the link's start", () => {
			expect(
				claimsAfterRewrite(
					"[A § Gate](./A.md#gate)'s rule binds every author of each change, now.",
				)[0].message,
			).toContain(
				'"[A § Gate](./A.md#gate)\'s rule binds every author of each change, now." claims',
			);
		});
	});

	describe('interfaces', () => {
		it('a claim from inside the section it claims about is skipped', () => {
			expect(
				listClaimInbound(
					outline({
						'A.md':
							"# A\n\n## Gate\n\nThe gate runs only on a push; [§ Gate](#gate)'s rule binds.\n",
					}),
					outline({ 'A.md': GATE_BEFORE }),
				),
			).toEqual([]);
		});

		it("a claim from another document's section at the target's index is listed", () => {
			expect(
				claimsAfterRewrite(
					"## Use\n\n[A § Gate](./A.md#gate)'s rule binds every author.",
				).length,
			).toBe(1);
		});

		it('a claim about a section the change added is listed', () => {
			expect(
				listClaimInbound(
					outline({
						'A.md': `${GATE_BEFORE}\n## New\n\nNew rule text.\n`,
						'B.md': "# B\n\n[A § New](./A.md#new)'s rule binds.\n",
					}),
					outline({
						'A.md': GATE_BEFORE,
						'B.md': "# B\n\n[A § New](./A.md#new)'s rule binds.\n",
					}),
				)[0].message,
			).toContain('claims something of A.md#new, which this change rewrote');
		});

		it('a claim about a section of a document the change added is listed', () => {
			expect(
				listClaimInbound(
					outline({
						'C.md': '# C\n\n## Gate\n\nNew rule text.\n',
						'B.md': "# B\n\n[C § Gate](./C.md#gate)'s rule binds.\n",
					}),
					outline({ 'B.md': "# B\n\n[C § Gate](./C.md#gate)'s rule binds.\n" }),
				).length,
			).toBe(1);
		});

		it("a rewrite below a child heading leaves the parent's own text alone", () => {
			expect(
				listClaimInbound(
					outline({
						'A.md':
							'# A\n\n## Gate\n\nThe gate runs on every commit.\n\n### Detail\n\nChanged detail.\n',
						'B.md': "# B\n\n[A § Gate](./A.md#gate)'s rule binds.\n",
					}),
					outline({
						'A.md':
							'# A\n\n## Gate\n\nThe gate runs on every commit.\n\n### Detail\n\nOld detail.\n',
						'B.md': "# B\n\n[A § Gate](./A.md#gate)'s rule binds.\n",
					}),
				),
			).toEqual([]);
		});

		it('a claim from a child section of the section it claims about is listed', () => {
			expect(
				listClaimInbound(
					outline({
						'A.md':
							"# A\n\n## Gate\n\nThe gate runs only on a push.\n\n### Detail\n\n[§ Gate](#gate)'s rule binds.\n",
					}),
					outline({
						'A.md':
							"# A\n\n## Gate\n\nThe gate runs on every commit.\n\n### Detail\n\n[§ Gate](#gate)'s rule binds.\n",
					}),
				).length,
			).toBe(1);
		});

		it("the opening is the section's own text, without its child sections", () => {
			expect(
				listClaimInbound(
					outline({
						'A.md':
							'# A\n\n## Gate\n\nThe gate runs only on a push.\n\n### Detail\n\nDetail text.\n',
						'B.md': "# B\n\n[A § Gate](./A.md#gate)'s rule binds.\n",
					}),
					outline({
						'A.md':
							'# A\n\n## Gate\n\nThe gate runs on every commit.\n\n### Detail\n\nDetail text.\n',
						'B.md': "# B\n\n[A § Gate](./A.md#gate)'s rule binds.\n",
					}),
				)[0].message,
			).toContain('it now opens: "## gate the gate runs only on a push.…"');
		});

		it("claims in two documents come in the documents' order", () => {
			expect(
				listClaimInbound(
					outline({
						'A.md': GATE_AFTER,
						'C.md': "# C\n\n[A § Gate](./A.md#gate)'s rule binds.\n",
						'B.md': "# B\n\n[A § Gate](./A.md#gate)'s rule binds.\n",
					}),
					outline({
						'A.md': GATE_BEFORE,
						'C.md': "# C\n\n[A § Gate](./A.md#gate)'s rule binds.\n",
						'B.md': "# B\n\n[A § Gate](./A.md#gate)'s rule binds.\n",
					}),
				).map((finding) => finding.path),
			).toEqual(['C.md', 'B.md']);
		});

		it('two claiming links in one block give two findings, in offset order', () => {
			expect(
				claimsAfterRewrite(
					"Per [A § Gate](./A.md#gate), yes,\nand [A § Gate](./A.md#gate)'s rule binds.",
				).map((finding) => finding.line),
			).toEqual([3, 4]);
		});
	});
	describe('simple', () => {
		it("a claim from another section of the target's own document is listed", () => {
			expect(
				listClaimInbound(
					outline({
						'A.md': `${GATE_AFTER}\n## Other\n\n[§ Gate](#gate)'s rule binds.\n`,
					}),
					outline({
						'A.md': `${GATE_BEFORE}\n## Other\n\n[§ Gate](#gate)'s rule binds.\n`,
					}),
				).length,
			).toBe(1);
		});

		it('every link of a block is read, not only its first', () => {
			expect(
				claimsAfterRewrite(
					"See [A](./A.md), then [A § Gate](./A.md#gate)'s rule binds.",
				).length,
			).toBe(1);
		});

		it('a section is matched to its baseline by slug, not by position', () => {
			expect(
				listClaimInbound(
					outline({
						'A.md':
							'# A\n\n## Intro\n\nNew intro.\n\n## Gate\n\nThe gate runs on every commit.\n',
						'B.md': "# B\n\n[A § Gate](./A.md#gate)'s rule binds.\n",
					}),
					outline({
						'A.md': GATE_BEFORE,
						'B.md': "# B\n\n[A § Gate](./A.md#gate)'s rule binds.\n",
					}),
				),
			).toEqual([]);
		});

		it('the excerpt keeps the code spans of the text', () => {
			expect(
				claimsAfterRewrite(
					"The `gate` rule: [A § Gate](./A.md#gate)'s rule binds.",
				)[0].message,
			).toContain(
				'"The `gate` rule: [A § Gate](./A.md#gate)\'s rule binds." claims',
			);
		});

		it('the excerpt reads a double space or a tab inside a line as one space', () => {
			expect(
				claimsAfterRewrite('The  rule\tholds per [A § Gate](./A.md#gate).')[0]
					.message,
			).toContain('"The rule holds per [A § Gate](./A.md#gate)." claims');
		});
	});
});
