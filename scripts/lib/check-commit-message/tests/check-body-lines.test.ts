import { describe, expect, it } from 'vitest';
import checkBodyLines from '../check-body-lines.mjs';
import type { TriggerResult } from '../../security-trigger/types.mjs';

describe('checkBodyLines', () => {
	describe('zero', () => {
		it('a null settings line → no findings, whatever the trigger says', () => {
			expect(check([], null, FIRED_AND_GOVERNANCE)).toEqual([]);
		});

		it('a ceremony: settings line is judged like any → the review-line finding', () => {
			expect(checksOf(check([], CEREMONY, NOT_FIRED))).toEqual(['review-line']);
		});

		it('a body with no review line → one review-line finding', () => {
			expect(checksOf(check([], TRACE, NOT_FIRED))).toEqual(['review-line']);
		});

		it('the missing review line is an error', () => {
			expect(check([], TRACE, NOT_FIRED)[0]?.severity).toBe('error');
		});

		it('the missing review line names checklist 6, fresh as the fallback review', () => {
			expect(check([], TRACE, NOT_FIRED)[0]?.message).toContain(
				'checklist 6, fresh',
			);
		});
	});

	describe('one', () => {
		it('one review line, nothing fired → no findings', () => {
			expect(check([REVIEW], TRACE, NOT_FIRED)).toEqual([]);
		});

		it('a review line run self counts', () => {
			expect(
				check(['checklist 4, self: PROCEED 92%'], TRACE, NOT_FIRED),
			).toEqual([]);
		});

		it('a finding names the message file, with no line', () => {
			expect(check([], TRACE, NOT_FIRED)[0]).toMatchObject({
				path: MESSAGE_FILE,
				line: null,
			});
		});
	});

	describe('many', () => {
		it.each([
			['the plain form', 'checklist 6, fresh: PROCEED 88%'],
			[
				"0d41556a's multi-round first line",
				'checklist 6, fresh: CONSIDER 80%: 4 MAJOR + 11 MINOR, all fixed → CONSIDER 85%:',
			],
			[
				'a multi-round line ending in PAUSE',
				'checklist 6, fresh: CONSIDER 85%: 1 IMPORTANT + 5 MINOR, all fixed → PAUSE',
			],
			[
				'a parenthesis before the colon',
				"checklist 7, fresh (with checklist 6's items): CONSIDER 85%: 2 IMPORTANT + 4",
			],
			[
				'a parenthesis before fresh',
				"checklist 6 (with checklist 2's items on hooks/DOCS.md), fresh: CONSIDER 84%:",
			],
			[
				'a parenthesis after fresh',
				'checklist 6, fresh (with its security item): PROCEED 88%',
			],
			[
				'a line handed to the human',
				'checklist 3, fresh: PAUSE 85%, to the human (S4b-R28–R31): 1 BLOCKER + 7',
			],
			[
				'checklist 1, multi-round',
				'checklist 1, fresh: CONSIDER 80%: 5 IMPORTANT + 4 MINOR, all fixed → PROCEED',
			],
			[
				'checklist 2, multi-round',
				'checklist 2, fresh: CONSIDER 80%: 3 IMPORTANT + 5 MINOR, 6 fixed, 1 to',
			],
			['checklist 8', 'checklist 8, fresh: PROCEED 90%'],
			['an indented line', '  checklist 4, fresh: PROCEED 92%'],
		])('%s is a review line', (_form, line) => {
			expect(check(['what and why', '', line], TRACE, NOT_FIRED)).toEqual([]);
		});

		it.each([
			['a model tier after fresh', 'checklist 6, fresh (sonnet): PROCEED 88%'],
			[
				'the checklists a commit outside Phase 0 added',
				'checklist 6, fresh (with checklists 3 and 4): PROCEED 90%',
			],
			[
				'a re-verify of checklist 6',
				're-verify of checklist 6, fresh: PROCEED 90%',
			],
			[
				'a re-verify of checklist 4 run self',
				're-verify of checklist 4, self: PROCEED 90%',
			],
			[
				'a multi-round re-verify',
				're-verify of checklist 8, fresh: CONSIDER 85%: 1 MINOR → PROCEED 90%',
			],
			[
				'an indented re-verify',
				'  re-verify of checklist 2, fresh: PROCEED 88%',
			],
		])('%s is a review line', (_form, line) => {
			expect(check(['what and why', '', line], TRACE, NOT_FIRED)).toEqual([]);
		});

		it('no review line and a governance document → two review-line findings', () => {
			expect(checksOf(check([], TRACE, GOVERNANCE))).toEqual([
				'review-line',
				'review-line',
			]);
		});

		it('review-line findings come before pass-line ones', () => {
			expect(checksOf(check([], TRACE, FIRED))).toEqual([
				'review-line',
				'pass-line',
			]);
		});

		it('every check failing → review-line, review-line, pass-line', () => {
			expect(checksOf(check([], TRACE, FIRED_AND_GOVERNANCE))).toEqual([
				'review-line',
				'review-line',
				'pass-line',
			]);
		});

		it('fired and a governance document, both lines present → no findings', () => {
			expect(
				check(
					[
						'checklist 6, fresh: PROCEED 88%',
						'security trace (staged): PROCEED 90%',
					],
					TRACE,
					FIRED_AND_GOVERNANCE,
				),
			).toEqual([]);
		});
	});

	describe('boundaries — what is not a review line', () => {
		it.each([
			[
				'prose starting with a checklist',
				"checklist 2's Phase 0 security question into the design and sketch challenges;",
			],
			[
				"prose starting with a checklist's quote",
				'checklist 4\'s "The exceptions:" and § Fix or reroll\'s "except step 8\'s wait";',
			],
			[
				'a full review line',
				'full review, 969324e8 1c9b0273 223ddd4b 0935b775 d31e631d 4586939c 71761f8b: PROCEED 90%',
			],
			['a pass line', 'security diff (staged): PROCEED 88%'],
			[
				'a session security line',
				'security diff, session, 329082ed 07394dde e5ba2391 8d5d8319 76823199 54a71e83: CONSIDER 85%',
			],
			['checklist 0', 'checklist 0, fresh: PROCEED 90%'],
			['checklist 9', 'checklist 9, fresh: PROCEED 90%'],
			['checklist 10', 'checklist 10, fresh: PROCEED 90%'],
			['no fresh or self', 'checklist 6: PROCEED 88%'],
			['fresh inside another word', 'checklist 6, refreshed: PROCEED 88%'],
			['no percentage', 'checklist 6, fresh: PROCEED'],
			['an unknown verdict', 'checklist 6, fresh: APPROVED 88%'],
			['a mention mid-line', 'see checklist 6, fresh: PROCEED 88%'],
		])('%s → the review-line finding', (_case, line) => {
			expect(checksOf(check([line], TRACE, NOT_FIRED))).toEqual([
				'review-line',
			]);
		});

		it.each([
			['a full review line with no SHAs', 'full review: PROCEED 90%'],
			[
				'a re-verify naming the full review',
				're-verify of the full review, fresh: PROCEED 90%',
			],
			[
				"a security review's re-verify",
				're-verify of security trace, fresh: PROCEED 90%',
			],
			['a re-verify with no of', 're-verify checklist 6, fresh: PROCEED 90%'],
			[
				'a re-verify of checklist 9',
				're-verify of checklist 9, fresh: PROCEED 90%',
			],
			[
				'prose starting with a retired review name',
				"implementation audit's focus areas, read whole;",
			],
			['a retired review name with no run', 'test strategy: PROCEED 88%'],
		])('%s → only the missing-review-line finding', (_case, line) => {
			expect(checksOf(check([line], TRACE, NOT_FIRED))).toEqual([
				'review-line',
			]);
		});

		it('a verdict wrapped onto the next body line is not read', () => {
			expect(
				checksOf(
					check(
						["checklist 7, fresh (with checklist 6's items):", 'PROCEED 90%'],
						TRACE,
						NOT_FIRED,
					),
				),
			).toEqual(['review-line']);
		});

		it('a verdict before the run is not read → the review-line finding', () => {
			expect(
				checksOf(check(['checklist 6: PROCEED 88% (fresh)'], TRACE, NOT_FIRED)),
			).toEqual(['review-line']);
		});
	});

	describe('boundaries — a governance document', () => {
		it('only a checklist 4, fresh line → one review-line finding', () => {
			expect(checksOf(check([REVIEW], TRACE, GOVERNANCE))).toEqual([
				'review-line',
			]);
		});

		it('the finding names the governance document', () => {
			expect(check([REVIEW], TRACE, GOVERNANCE)[0]?.message).toContain(
				'HUMANS.md',
			);
		});

		it('with two documents, the finding names the first', () => {
			expect(check([REVIEW], TRACE, TWO_GOVERNANCE)[0]?.message).toContain(
				'HUMANS.md',
			);
		});

		it('with two documents, the finding names the second', () => {
			expect(check([REVIEW], TRACE, TWO_GOVERNANCE)[0]?.message).toContain(
				'.claude/skills/commit/SKILL.md',
			);
		});

		it('with two documents, the finding names each apart', () => {
			expect(check([REVIEW], TRACE, TWO_GOVERNANCE)[0]?.message).toMatch(
				/HUMANS\.md[·,;\s]+\.claude\/skills\/commit\/SKILL\.md/,
			);
		});

		it('a checklist 6, fresh line → no findings', () => {
			expect(
				check(['checklist 6, fresh: PROCEED 88%'], TRACE, GOVERNANCE),
			).toEqual([]);
		});

		it('a checklist 6 line with a parenthesis before fresh → no findings', () => {
			expect(
				check(
					[
						"checklist 6 (with checklist 2's items on hooks/DOCS.md), fresh: CONSIDER 84%:",
					],
					TRACE,
					GOVERNANCE,
				),
			).toEqual([]);
		});

		it('a checklist 6, fresh line with its security item noted → no findings', () => {
			expect(
				check(
					['checklist 6, fresh (with its security item): PROCEED 88%'],
					TRACE,
					GOVERNANCE,
				),
			).toEqual([]);
		});

		it('a checklist 6, self line → one review-line finding', () => {
			expect(
				checksOf(check(['checklist 6, self: PROCEED 88%'], TRACE, GOVERNANCE)),
			).toEqual(['review-line']);
		});

		it('a self run naming fresh later in the line → one review-line finding', () => {
			expect(
				checksOf(
					check(
						['checklist 6, self (fresh unavailable): PROCEED 88%'],
						TRACE,
						GOVERNANCE,
					),
				),
			).toEqual(['review-line']);
		});

		it.each([
			[
				'a re-verify of checklist 6',
				're-verify of checklist 6, fresh: PROCEED 90%',
			],
			[
				'a re-verify of checklist 8',
				're-verify of checklist 8, fresh: PROCEED 90%',
			],
			[
				"a re-verify of checklist 6 with checklist 7's items",
				"re-verify of checklist 6, fresh (with checklist 7's items): PROCEED 88%",
			],
			[
				'a checklist 6 line naming its tier',
				'checklist 6, fresh (sonnet): PROCEED 88%',
			],
			[
				'a checklist 6 line naming the checklists it added',
				'checklist 6, fresh (with checklists 3 and 4): PROCEED 90%',
			],
		])('%s → no findings', (_case, line) => {
			expect(check([line], TRACE, GOVERNANCE)).toEqual([]);
		});

		it.each([
			[
				'a re-verify of checklist 4',
				're-verify of checklist 4, fresh: PROCEED 90%',
			],
			[
				'a re-verify of checklist 7',
				're-verify of checklist 7, fresh: PROCEED 90%',
			],
			[
				'a re-verify of checklist 6 run self',
				're-verify of checklist 6, self: PROCEED 90%',
			],
			[
				'a re-verify of checklist 8 run self, naming fresh later',
				're-verify of checklist 8, self (fresh unavailable): PROCEED 90%',
			],
			[
				'a checklist 4 line naming the checklists it added',
				'checklist 4, fresh (with checklists 2 and 3): PROCEED 90%',
			],
			['a plain checklist 8 line', 'checklist 8, fresh: PROCEED 90%'],
		])('%s → one review-line finding', (_case, line) => {
			expect(checksOf(check([line], TRACE, GOVERNANCE))).toEqual([
				'review-line',
			]);
		});

		it('the finding offers the checklist 6, fresh line', () => {
			expect(check([REVIEW], TRACE, GOVERNANCE)[0]?.message).toMatch(
				/(?<!re-verify of )checklist 6, fresh: <verdict> <n>%/,
			);
		});

		it('the finding offers the re-verify of checklist 6', () => {
			expect(check([REVIEW], TRACE, GOVERNANCE)[0]?.message).toContain(
				're-verify of checklist 6, fresh: <verdict> <n>%',
			);
		});

		it('the finding offers the re-verify of checklist 8', () => {
			expect(check([REVIEW], TRACE, GOVERNANCE)[0]?.message).toContain(
				're-verify of checklist 8, fresh: <verdict> <n>%',
			);
		});

		it("a checklist 7 line carrying checklist 6's items → one review-line finding", () => {
			expect(
				checksOf(
					check(
						[
							"checklist 7, fresh (with checklist 6's items): CONSIDER 85%: 2 IMPORTANT + 4",
						],
						TRACE,
						GOVERNANCE,
					),
				),
			).toEqual(['review-line']);
		});
	});

	describe('boundaries — the pass line', () => {
		it('fired, security: diff, a diff pass line → no findings', () => {
			expect(
				check([REVIEW, 'security diff (staged): PROCEED 88%'], DIFF, FIRED),
			).toEqual([]);
		});

		it('fired, security: diff, a trace pass line → no findings', () => {
			expect(
				check([REVIEW, 'security trace (staged): CONSIDER 80%'], DIFF, FIRED),
			).toEqual([]);
		});

		it('fired, security: trace, a trace pass line → no findings', () => {
			expect(
				check([REVIEW, 'security trace (staged): PROCEED 90%'], TRACE, FIRED),
			).toEqual([]);
		});

		it('fired, security: trace, only a diff pass line → one pass-line finding', () => {
			expect(
				checksOf(
					check([REVIEW, 'security diff (staged): PROCEED 88%'], TRACE, FIRED),
				),
			).toEqual(['pass-line']);
		});

		it('fired, security: trace, no pass line → one pass-line finding', () => {
			expect(checksOf(check([REVIEW], TRACE, FIRED))).toEqual(['pass-line']);
		});

		it('the missing pass line is an error', () => {
			expect(check([REVIEW], TRACE, FIRED)[0]?.severity).toBe('error');
		});

		it('at security: diff, the fix is a diff pass line', () => {
			expect(check([REVIEW], DIFF, FIRED)[0]?.message).toContain(
				'security diff (staged)',
			);
		});

		it('at security: trace, the fix is a trace pass line', () => {
			expect(check([REVIEW], TRACE, FIRED)[0]?.message).toContain(
				'security trace (staged)',
			);
		});

		it('fired, no security: key, no pass line → no findings', () => {
			expect(check([REVIEW], NO_SECURITY, FIRED)).toEqual([]);
		});

		it("the finding names the first reason's path", () => {
			expect(check([REVIEW], TRACE, TWO_REASONS)[0]?.message).toContain(
				'scripts/x.mjs',
			);
		});

		it("the finding names the second reason's path", () => {
			expect(check([REVIEW], TRACE, TWO_REASONS)[0]?.message).toContain(
				'src/a.ts',
			);
		});

		it("the finding names a reason's kind", () => {
			expect(check([REVIEW], TRACE, TWO_REASONS)[0]?.message).toContain('sink');
		});

		it('the finding names each reason apart', () => {
			expect(check([REVIEW], TRACE, TWO_REASONS)[0]?.message).toMatch(
				/scripts\/x\.mjs[·,;\s]+sink src\/a\.ts/,
			);
		});

		it('the finding points to the trigger script', () => {
			expect(check([REVIEW], TRACE, FIRED)[0]?.message).toContain(
				'npm run check:security-trigger',
			);
		});

		it('fired, security: off, no pass line → no findings', () => {
			expect(check([REVIEW], OFF, FIRED)).toEqual([]);
		});

		it('fired, security: off, an empty body → only the review-line finding', () => {
			expect(checksOf(check([], OFF, FIRED))).toEqual(['review-line']);
		});

		it('fired, no security: key, only a diff pass line → no findings', () => {
			expect(
				check(
					[REVIEW, 'security diff (staged): PROCEED 88%'],
					NO_SECURITY,
					FIRED,
				),
			).toEqual([]);
		});

		it('fired, no security: key, a trace pass line → no findings', () => {
			expect(
				check(
					[REVIEW, 'security trace (staged): PROCEED 90%'],
					NO_SECURITY,
					FIRED,
				),
			).toEqual([]);
		});

		it.each([
			[
				"0d41556a's multi-round line",
				'security diff (staged): CONSIDER 85%: 2 MAJOR + 7 MINOR, all fixed but two',
			],
			[
				'a line handed to the human',
				'security diff (staged): PAUSE 75%: 8 concerns, to the human (S4b-R37, S4b-R40)',
			],
			[
				"54a71e83's form with fresh",
				'security diff (staged), fresh: CONSIDER 80%: 2 MAJOR + 4 MINOR, all fixed →',
			],
			['an indented line', '  security diff (staged): PROCEED 88%'],
			[
				'a word of six hexadecimal characters',
				'security diff (staged): PROCEED 88%, abc123 noted',
			],
		])('%s is a pass line', (_form, line) => {
			expect(check([REVIEW, line], DIFF, FIRED)).toEqual([]);
		});

		it.each([
			[
				'a session line naming SHAs',
				'security diff, session, 329082ed 07394dde e5ba2391 8d5d8319 76823199 54a71e83: CONSIDER 85%',
			],
			[
				'a full review line',
				'full review, 969324e8 1c9b0273 223ddd4b 0935b775 d31e631d 4586939c 71761f8b: PROCEED 90%',
			],
			['a line with no (staged)', 'security trace: PROCEED 93%'],
			[
				'a staged line naming a SHA',
				'security diff (staged): PROCEED 88%, carried from 71761f8b',
			],
			[
				'a staged line naming an upper-case SHA',
				'security diff (staged): PROCEED 88%, carried from 71761F8B',
			],
			[
				'a SHA in parentheses',
				'security trace (staged): PROCEED 90% (71761f8b)',
			],
			[
				'a SHA before a possessive',
				"security trace (staged): PROCEED 90%, 71761f8b's pass",
			],
			[
				'other text before the colon',
				'security diff (staged), first instance: CONSIDER 80%',
			],
			['self in place of fresh', 'security diff (staged), self: PROCEED 88%'],
			['no percentage', 'security diff (staged): PROCEED'],
			['a mention mid-line', 'see security diff (staged): PROCEED 88%'],
		])('%s is not a pass line', (_case, line) => {
			expect(checksOf(check([REVIEW, line], DIFF, FIRED))).toEqual([
				'pass-line',
			]);
		});

		it('a staged line naming a seven-character SHA is not a pass line', () => {
			expect(
				checksOf(
					check(
						[REVIEW, 'security diff (staged): PROCEED 88% (71761f8)'],
						DIFF,
						FIRED,
					),
				),
			).toEqual(['pass-line']);
		});
	});

	describe('exceptions — a retired review name', () => {
		it.each([
			['an implementation audit', 'implementation audit, fresh: PROCEED 92%'],
			['a test strategy challenge', 'test strategy, fresh: CONSIDER 85%'],
			['an architectural sketch', 'architectural sketch, self: PAUSE 70%'],
			[
				'an architectural sketch challenge',
				'architectural sketch challenge, fresh: PROCEED 88%',
			],
			['a design challenge', 'design challenge, fresh: PROCEED 90%'],
			[
				'a re-verify of a retired name',
				're-verify of implementation audit, fresh: PROCEED 90%',
			],
			['an indented retired line', '  test strategy, fresh: PROCEED 88%'],
		])(
			'%s alone → the missing-review-line and the retired findings',
			(_form, line) => {
				expect(checksOf(check([line], TRACE, NOT_FIRED))).toEqual([
					'review-line',
					'review-line',
				]);
			},
		);

		it('a retired line beside a review line → one review-line finding', () => {
			expect(
				checksOf(
					check(
						[REVIEW, 'implementation audit, fresh: PROCEED 92%'],
						TRACE,
						NOT_FIRED,
					),
				),
			).toEqual(['review-line']);
		});

		it('the retired finding is an error', () => {
			expect(
				check(
					[REVIEW, 'test strategy, fresh: PROCEED 88%'],
					TRACE,
					NOT_FIRED,
				)[0]?.severity,
			).toBe('error');
		});

		it('the retired finding names the retired review name', () => {
			expect(
				check(
					[REVIEW, 'test strategy, fresh: PROCEED 88%'],
					TRACE,
					NOT_FIRED,
				)[0]?.message,
			).toContain('test strategy');
		});

		it.each([
			[
				'design challenge, fresh: PROCEED 90%',
				'checklist 1, fresh: <verdict> <n>%',
			],
			[
				'architectural sketch, fresh: PROCEED 90%',
				'checklist 2, fresh: <verdict> <n>%',
			],
			[
				'architectural sketch challenge, fresh: PROCEED 90%',
				'checklist 2, fresh: <verdict> <n>%',
			],
			[
				'test strategy, fresh: PROCEED 90%',
				'checklist 3, fresh: <verdict> <n>%',
			],
			[
				'implementation audit, fresh: PROCEED 90%',
				'checklist 4, fresh: <verdict> <n>%',
			],
			[
				'implementation audit, self: PROCEED 90%',
				'checklist 4, self: <verdict> <n>%',
			],
			[
				're-verify of design challenge, fresh: PROCEED 90%',
				're-verify of checklist 1, fresh: <verdict> <n>%',
			],
		])('%s → its fix is %s', (line, fix) => {
			expect(check([REVIEW, line], TRACE, NOT_FIRED)[0]?.message).toContain(
				fix,
			);
		});

		it.each([
			['implementation audit, fresh: PROCEED 90%'],
			['design challenge, self: PROCEED 90%'],
		])('%s → its fix carries no re-verify prefix', (line) => {
			expect(check([REVIEW, line], TRACE, NOT_FIRED)[0]?.message).not.toContain(
				're-verify of',
			);
		});

		it('a retired line with no re-verify → its fix has nothing joined before checklist', () => {
			expect(
				check(
					[REVIEW, 'implementation audit, fresh: PROCEED 90%'],
					TRACE,
					NOT_FIRED,
				)[0]?.message,
			).toMatch(/(?<=^|\s)checklist 4, fresh: <verdict> <n>%/);
		});

		it.each([
			[
				'a retired name mid-line',
				'see implementation audit, fresh: PROCEED 92%',
			],
			[
				'a retired name inside a review line',
				'checklist 4, fresh (was the implementation audit): PROCEED 90%',
			],
		])('%s beside a review line → no findings', (_case, line) => {
			expect(check([REVIEW, line], TRACE, NOT_FIRED)).toEqual([]);
		});

		it('a retired line does not satisfy a governance document', () => {
			expect(
				checksOf(
					check(
						[REVIEW, 'implementation audit, fresh: PROCEED 92%'],
						TRACE,
						GOVERNANCE,
					),
				),
			).toEqual(['review-line', 'review-line']);
		});

		it('no review line, a governance document and a retired line → the governance finding comes second', () => {
			expect(
				check(['test strategy, fresh: PROCEED 88%'], TRACE, GOVERNANCE)[1]
					?.message,
			).toContain('HUMANS.md');
		});

		it('no review line, a governance document and a retired line → the retired finding comes third', () => {
			expect(
				check(['test strategy, fresh: PROCEED 88%'], TRACE, GOVERNANCE)[2]
					?.message,
			).toContain('test strategy');
		});

		it('two retired lines → their findings in body order, the first', () => {
			expect(
				check(
					[
						REVIEW,
						'test strategy, fresh: PROCEED 88%',
						'design challenge, fresh: PROCEED 90%',
					],
					TRACE,
					NOT_FIRED,
				)[0]?.message,
			).toContain('checklist 3, fresh: <verdict> <n>%');
		});

		it('two retired lines → their findings in body order, the second', () => {
			expect(
				check(
					[
						REVIEW,
						'test strategy, fresh: PROCEED 88%',
						'design challenge, fresh: PROCEED 90%',
					],
					TRACE,
					NOT_FIRED,
				)[1]?.message,
			).toContain('checklist 1, fresh: <verdict> <n>%');
		});

		it('a retired line and a fired trigger → the retired finding before the pass-line one', () => {
			expect(
				checksOf(
					check([REVIEW, 'test strategy, fresh: PROCEED 88%'], TRACE, FIRED),
				),
			).toEqual(['review-line', 'pass-line']);
		});
	});

	describe('exceptions — the security level', () => {
		it('security: medium → one pass-line finding', () => {
			expect(checksOf(check([REVIEW], MEDIUM, NOT_FIRED))).toEqual([
				'pass-line',
			]);
		});

		it('security: medium is an error', () => {
			expect(check([REVIEW], MEDIUM, NOT_FIRED)[0]?.severity).toBe('error');
		});

		it('the finding names medium', () => {
			expect(check([REVIEW], MEDIUM, NOT_FIRED)[0]?.message).toContain(
				'medium',
			);
		});

		it('the finding names strict', () => {
			expect(check([REVIEW], STRICT, NOT_FIRED)[0]?.message).toContain(
				'strict',
			);
		});

		it('security: medium, fired, no pass line → only the value finding', () => {
			expect(check([REVIEW], MEDIUM, FIRED)).toHaveLength(1);
		});

		it('an empty security: value → one pass-line finding', () => {
			expect(
				checksOf(
					check(
						[REVIEW],
						'work: software · twin-doc: none · ddd: on · security: · prospective',
						NOT_FIRED,
					),
				),
			).toEqual(['pass-line']);
		});

		it('two security: keys, off then trace → one pass-line finding', () => {
			expect(
				checksOf(
					check(
						[REVIEW],
						'work: software · twin-doc: none · security: off · security: trace · prospective',
						NOT_FIRED,
					),
				),
			).toEqual(['pass-line']);
		});

		it('two security: keys, both trace → one pass-line finding', () => {
			expect(
				checksOf(
					check(
						[REVIEW],
						'work: software · twin-doc: none · security: trace · security: trace · prospective',
						NOT_FIRED,
					),
				),
			).toEqual(['pass-line']);
		});

		it('two security: keys, fired, no pass line → only the repeated-key finding', () => {
			expect(
				check(
					[REVIEW],
					'work: software · twin-doc: none · security: off · security: trace · prospective',
					FIRED,
				),
			).toHaveLength(1);
		});

		it('the repeated-key finding names the key', () => {
			expect(
				check(
					[REVIEW],
					'work: software · twin-doc: none · security: off · security: trace · prospective',
					NOT_FIRED,
				)[0]?.message,
			).toContain('security:');
		});

		it('three security: keys → one pass-line finding', () => {
			expect(
				checksOf(
					check(
						[REVIEW],
						'work: software · twin-doc: none · security: off · security: diff · security: trace · prospective',
						NOT_FIRED,
					),
				),
			).toEqual(['pass-line']);
		});

		it('security:diff with no space reads diff', () => {
			expect(
				check(
					[REVIEW, 'security diff (staged): PROCEED 88%'],
					'work: software · twin-doc: none · security:diff · prospective',
					FIRED,
				),
			).toEqual([]);
		});

		it('a key only ending in security: sets no level, so nothing is owed', () => {
			expect(
				check(
					[REVIEW],
					'work: software · twin-doc: none · nosecurity: trace · prospective',
					FIRED,
				),
			).toEqual([]);
		});

		it('a key after a hyphen, pre-security:, sets no level, so nothing is owed', () => {
			expect(
				check(
					[REVIEW],
					'work: software · twin-doc: none · pre-security: trace · prospective',
					FIRED,
				),
			).toEqual([]);
		});

		it('nosecurity: beside a security: key is no second key, so a diff pass line suffices', () => {
			expect(
				check(
					[REVIEW, 'security diff (staged): PROCEED 88%'],
					'work: software · twin-doc: none · nosecurity: off · security: diff · prospective',
					FIRED,
				),
			).toEqual([]);
		});
	});
});

function check(
	body: string[],
	settingsLine: string | null,
	triggerResult: TriggerResult,
) {
	return checkBodyLines({
		body,
		settingsLine,
		triggerResult,
		messageFile: MESSAGE_FILE,
	});
}

function checksOf(findings: { check: string }[]): string[] {
	return findings.map((finding) => finding.check);
}

const MESSAGE_FILE = '.git/COMMIT_EDITMSG';

const REVIEW = 'checklist 4, fresh: PROCEED 92%';

const TRACE =
	'work: software · twin-doc: none · ddd: on · tests: full · review: fresh · security: trace · prospective';
const DIFF =
	'work: software · twin-doc: none · ddd: on · tests: full · review: fresh · security: diff · prospective';
const OFF =
	'work: software · twin-doc: none · ddd: on · tests: full · review: fresh · security: off · prospective';
const MEDIUM =
	'work: software · twin-doc: none · ddd: on · tests: full · review: fresh · security: medium · prospective';
const STRICT =
	'work: software · twin-doc: none · ddd: on · tests: full · review: fresh · security: strict · prospective';
const NO_SECURITY =
	'work: software · twin-doc: none · ddd: on · tests: full · review: fresh · prospective';
const CEREMONY =
	'work: software · twin-doc: none · ceremony: medium · prospective';

const NOT_FIRED: TriggerResult = { reasons: [], governanceDocuments: [] };
const FIRED: TriggerResult = {
	reasons: [
		{ kind: 'path', path: 'scripts/x.mjs', line: null, detail: 'scripts/**' },
	],
	governanceDocuments: [],
};
const TWO_REASONS: TriggerResult = {
	reasons: [
		{ kind: 'path', path: 'scripts/x.mjs', line: null, detail: 'scripts/**' },
		{
			kind: 'sink',
			path: 'src/a.ts',
			line: 3,
			detail: 'an added line matching the sink list',
		},
	],
	governanceDocuments: [],
};
const GOVERNANCE: TriggerResult = {
	reasons: [],
	governanceDocuments: ['HUMANS.md'],
};
const TWO_GOVERNANCE: TriggerResult = {
	reasons: [],
	governanceDocuments: ['HUMANS.md', '.claude/skills/commit/SKILL.md'],
};
const FIRED_AND_GOVERNANCE: TriggerResult = {
	reasons: [
		{
			kind: 'sink',
			path: 'src/a.ts',
			line: 3,
			detail: 'an added line matching the sink list',
		},
	],
	governanceDocuments: ['DEV.md'],
};
