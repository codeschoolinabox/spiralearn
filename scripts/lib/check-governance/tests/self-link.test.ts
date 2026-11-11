import { describe, expect, it } from 'vitest';
import outlineDocuments from '../outline-documents.mjs';
import parseDocument from '../parse.mjs';
import checkSelfLinks from '../self-link.mjs';

function outline(files: Record<string, string>) {
	return outlineDocuments(
		Object.entries(files).map(([path, content]) =>
			parseDocument({ path, content }),
		),
	);
}

function checkOne(content: string) {
	return checkSelfLinks(outline({ 'A.md': content }));
}

function inRules(sentence: string) {
	return checkOne(`# A\n\n## Rules\n\n${sentence}\n`);
}

describe('checkSelfLinks', () => {
	describe('zero', () => {
		it('no documents raise no finding', () => {
			expect(checkSelfLinks([])).toEqual([]);
		});

		it('a link to another section raises no finding', () => {
			expect(
				checkOne(
					'# A\n\n## Rules\n\nSee [§ Other](#other).\n\n## Other\n\nText.\n',
				),
			).toEqual([]);
		});
	});

	describe('one', () => {
		it('a citation opening a parenthesis is advisory at the link', () => {
			expect(
				checkOne(
					'# A\n\n## Governance rationale\n\n### phase-0\n\nThe ask is ruled here ([HUMANS.md § Governance rationale › phase-0](#phase-0), human ruling 2026-08-14).\n',
				),
			).toEqual([
				{
					path: 'A.md',
					line: 7,
					check: 'self-link',
					severity: 'advisory',
					message:
						'[HUMANS.md § Governance rationale › phase-0](#phase-0) points at § phase-0, the section it sits in — fix: if the text moved here, drop the pointer or aim it at the place it meant',
				},
			]);
		});

		it('a link written as a noun in its sentence is not reported', () => {
			expect(
				checkOne(
					'# A\n\n## 13. Deep Freeze\n\nThis freeze guards the untyped consumer\n[§ 13. Deep Freeze](#13-deep-freeze) exists to protect.\n',
				),
			).toEqual([]);
		});
	});

	describe('many', () => {
		it.each([
			['see'],
			['See'],
			['per'],
			['in'],
			['from'],
			['as'],
			['cf.'],
			['under'],
		])('a link after the citing word %s is reported', (word) => {
			expect(
				inRules(`The rule holds, ${word} [§ Rules](#rules) for it.`).length,
			).toBe(1);
		});

		it("a link directly before 's is reported", () => {
			expect(inRules("[§ Rules](#rules)'s rule holds.").length).toBe(1);
		});

		it('a link directly before ’s is reported', () => {
			expect(inRules('[§ Rules](#rules)’s rule holds.').length).toBe(1);
		});

		it('two self-links in one document are both reported, in order', () => {
			expect(
				inRules(
					'First (see [§ Rules](#rules)).\n\nThen per [§ Rules](#rules) again.',
				).map((finding) => finding.line),
			).toEqual([5, 7]);
		});
	});

	describe('boundaries', () => {
		it('a citing word inside a longer word is none', () => {
			expect(inRules('We foresee [§ Rules](#rules) holding.')).toEqual([]);
		});

		it("'s followed by a letter is no possessive", () => {
			expect(inRules("[§ Rules](#rules)'site holds.")).toEqual([]);
		});

		it('a parenthesis with a space before the link is not directly before it', () => {
			expect(inRules('A note ( [§ Rules](#rules) ) here.')).toEqual([]);
		});

		it('a citing word earlier in the sentence than the link is none', () => {
			expect(
				inRules('As written, the [§ Rules](#rules) section holds.'),
			).toEqual([]);
		});

		it("'s later in the sentence than the link is no possessive", () => {
			expect(inRules("The [§ Rules](#rules) text is the rule's home.")).toEqual(
				[],
			);
		});

		it('a child section citing its parent is not reported', () => {
			expect(
				checkOne(
					'# A\n\n## Parent\n\n### Child\n\nAs summarized in [§ Parent](#parent) above.\n',
				),
			).toEqual([]);
		});

		it('a parent citing itself from its own text is reported', () => {
			expect(
				checkOne(
					'# A\n\n## Parent\n\nAs summarized in [§ Parent](#parent) here.\n\n### Child\n\nText.\n',
				).length,
			).toBe(1);
		});
	});

	describe('reading the text', () => {
		it('a code span between the citing word and the link reads as whitespace', () => {
			expect(
				checkSelfLinks(
					outline({
						'A.md':
							'# A\n\n## Rules\n\nThe rule holds, see `x` [§ Rules](#rules) for it.\n',
					}),
				).length,
			).toBe(1);
		});

		it('a citing word followed by two spaces is still a citing word', () => {
			expect(
				checkSelfLinks(
					outline({
						'A.md':
							'# A\n\n## Rules\n\nThe rule holds, see  [§ Rules](#rules) for it.\n',
					}),
				).length,
			).toBe(1);
		});

		it('a citing word after _ is no citing word', () => {
			expect(
				checkSelfLinks(
					outline({
						'A.md': '# A\n\n## Rules\n\nThe x_see [§ Rules](#rules) holds.\n',
					}),
				),
			).toEqual([]);
		});

		it('a citing word after a non-ASCII letter is no citing word', () => {
			expect(inRules('The ésee [§ Rules](#rules) holds.')).toEqual([]);
		});

		it("'s followed by a non-ASCII letter is no possessive", () => {
			expect(inRules("[§ Rules](#rules)'sé holds.")).toEqual([]);
		});
	});

	describe('interfaces', () => {
		it('a link to the same slug in another document is not reported', () => {
			expect(
				checkSelfLinks(
					outline({
						'A.md': '# A\n\n## Rules\n\nSee [§ Rules](./B.md#rules).\n',
						'B.md': '# B\n\n## Rules\n\nText.\n',
					}),
				),
			).toEqual([]);
		});

		it('a link naming its own document by path is reported', () => {
			expect(inRules('See [§ Rules](./A.md#rules) for it.').length).toBe(1);
		});

		it('a link to its own document above the first heading is not reported', () => {
			expect(
				checkOne('See [this document](./A.md) first.\n\n# A\n\nText.\n'),
			).toEqual([]);
		});

		it('a link in a heading line is skipped', () => {
			expect(checkOne('# A\n\n## ([](#f))\n\nText.\n')).toEqual([]);
		});
	});
});
