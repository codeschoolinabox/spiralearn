import { describe, expect, it } from 'vitest';
import runChecks from '../run-checks.mjs';

describe('runChecks', () => {
	describe('zero', () => {
		it('an empty body fails only the settings-line check', () => {
			expect(checksOf(run([], 0))).toEqual(['settings-line']);
		});
	});

	describe('one', () => {
		it('a settings line and no pin removal pass every check', () => {
			expect(run([SETTINGS], 0)).toEqual([]);
		});

		it('a differently-shaped settings line also passes', () => {
			expect(
				run(['work: software - twin-doc: machine - ddd: on - prospective'], 0),
			).toEqual([]);
		});

		it('a missing settings line is an error', () => {
			expect(run([], 0)[0]?.severity).toBe('error');
		});

		it.skip('the settings-line fix shows the full form, every dial at its default and two values to fill in', () => {
			expect(run([], 0)[0]?.message).toBe(`${FIX_PREFIX}${FIX_FORM}`);
		});

		it.skip('the settings-line fix copied unfilled is no settings line', () => {
			expect(checksOf(run([copiedFix()], 0))).toEqual(['settings-line']);
		});

		it.skip('the settings-line fix with its twin-doc filled and its review: placeholder unfilled passes', () => {
			expect(
				run(
					[
						copiedFix().replace(
							"<the module's standing value, or none>",
							'none',
						),
					],
					0,
				),
			).toEqual([]);
		});

		it('the settings-line fix names no ceremony level', () => {
			expect(run([], 0)[0]?.message).not.toContain('ceremony');
		});

		it('every finding names the message file, with no line', () => {
			expect(run([], 0)[0]).toMatchObject({ path: MESSAGE_FILE, line: null });
		});
	});

	describe('many', () => {
		it('a pin count of three fails the pin check', () => {
			expect(checksOf(run([SETTINGS], 3))).toEqual(['pin']);
		});

		it('an empty body with a pin removal fails the settings-line and pin checks', () => {
			expect(checksOf(run([], 1))).toEqual(['settings-line', 'pin']);
		});

		it('findings come in settings-line, pin, word-ceiling order', () => {
			expect(checksOf(run([words(251)], 1))).toEqual([
				'settings-line',
				'pin',
				'word-ceiling',
			]);
		});

		it('all three findings at once are all errors', () => {
			expect(run([words(251)], 1).map((finding) => finding.severity)).toEqual([
				'error',
				'error',
				'error',
			]);
		});
	});

	describe('boundaries — the settings line', () => {
		it('a settings line carrying the ceremony: key is an error', () => {
			expect(
				run(
					['work: software · twin-doc: none · ceremony: medium · prospective'],
					0,
				),
			).toMatchObject([{ check: 'settings-line', severity: 'error' }]);
		});

		it('the ceremony finding names the retired key and the dials', () => {
			expect(
				run(
					['work: software · twin-doc: none · ceremony: medium · prospective'],
					0,
				)[0]?.message,
			).toContain('the retired ceremony key — write the dials');
		});

		it('a ceremony: key after a comma is the retired key', () => {
			expect(
				checksOf(
					run(
						['work: software, twin-doc: none, ceremony: full, prospective'],
						0,
					),
				),
			).toEqual(['settings-line']);
		});

		it('a key only ending in ceremony is not the retired key', () => {
			expect(
				run(
					['work: software · twin-doc: none · preceremony: x · prospective'],
					0,
				),
			).toEqual([]);
		});

		it('a ceremony: after the direction word is not on the line', () => {
			expect(
				run(
					['work: software · twin-doc: none · prospective, ceremony: medium'],
					0,
				),
			).toEqual([]);
		});

		it('two recognized settings lines are an error', () => {
			expect(checksOf(run([SETTINGS, '', OTHER_SETTINGS], 0))).toEqual([
				'settings-line',
			]);
		});

		it('a fenced example line before the real one makes two', () => {
			expect(
				checksOf(
					run(
						[
							'```text',
							'work: software · twin-doc: none · security: off · prospective',
							'```',
							'',
							SETTINGS,
						],
						0,
					),
				),
			).toEqual(['settings-line']);
		});

		it('a line that is not recognized does not make two', () => {
			expect(run(['work: software · prospective', '', SETTINGS], 0)).toEqual(
				[],
			);
		});

		it('a line that is not recognized, in the paragraph of one that is, does not make two', () => {
			expect(
				run(
					[
						'work: software · prospective',
						'work: software · twin-doc: none · ddd: on · tests: full · review: fresh · security: trace · prospective',
					],
					0,
				),
			).toEqual([]);
		});

		it('the more-than-one finding is an error', () => {
			expect(run([SETTINGS, '', OTHER_SETTINGS], 0)).toMatchObject([
				{ check: 'settings-line', severity: 'error' },
			]);
		});

		it('the more-than-one fix says to keep one', () => {
			expect(run([SETTINGS, '', OTHER_SETTINGS], 0)[0]?.message).toContain(
				'keep one',
			);
		});

		it('an indented settings line passes', () => {
			expect(run([`   ${SETTINGS}`], 0)).toEqual([]);
		});

		it('a settings line wrapped onto a second line of its paragraph passes', () => {
			expect(
				run(['work: software · twin-doc: none ·', 'ddd: on · prospective'], 0),
			).toEqual([]);
		});

		it('an unrecognized start line does not reach past the next one to count it twice', () => {
			expect(run(['work: software ·', SETTINGS], 0)).toEqual([]);
		});

		it('unrecognized start lines after a recognized one in its paragraph do not make two', () => {
			expect(run([SETTINGS, 'work: draft', 'notes', 'work: draft'], 0)).toEqual(
				[],
			);
		});

		it('two lines, one carrying ceremony:, are two settings-line findings', () => {
			expect(
				checksOf(
					run(
						[
							SETTINGS,
							'',
							'work: software · twin-doc: none · ceremony: medium · prospective',
						],
						0,
					),
				),
			).toEqual(['settings-line', 'settings-line']);
		});

		it('two lines both carrying ceremony: give one ceremony finding', () => {
			expect(
				run(
					[
						'work: software · twin-doc: none · ceremony: medium · prospective',
						'',
						'work: software · twin-doc: none · ceremony: full · prospective',
					],
					0,
				).filter((finding) => finding.message.includes('retired ceremony')),
			).toHaveLength(1);
		});

		it('a ceremony: key on the wrapped second line of a settings line is the retired key', () => {
			expect(
				run(
					[
						'work: software · twin-doc: none · ddd: on ·',
						'ceremony: medium · prospective',
					],
					0,
				).map((finding) => finding.message),
			).toEqual(['the retired ceremony key — write the dials']);
		});
	});

	describe('boundaries — the pin check', () => {
		it('a pin removal without a pin-change line is an error', () => {
			expect(run([SETTINGS], 1)).toMatchObject([
				{ check: 'pin', severity: 'error' },
			]);
		});

		it('the pin fix asks for the human sign-off, cited', () => {
			expect(run([SETTINGS], 1)[0]?.message).toContain('sign-off');
		});

		it('a pin-change line naming the ruling passes', () => {
			expect(
				run([SETTINGS, 'pin-change: human 2026-09-24 "the rule changed"'], 1),
			).toEqual([]);
		});

		it('an indented pin-change line passes', () => {
			expect(run([SETTINGS, '  pin-change: human 2026-09-24 "x"'], 1)).toEqual(
				[],
			);
		});

		it('a bare pin-change: with nothing after it does not count', () => {
			expect(checksOf(run([SETTINGS, 'pin-change:'], 1))).toEqual(['pin']);
		});

		it('a pin-change: with only whitespace after it does not count', () => {
			expect(checksOf(run([SETTINGS, 'pin-change:   '], 1))).toEqual(['pin']);
		});

		it('a pin-change line with two spaces after its colon passes', () => {
			expect(run([SETTINGS, 'pin-change:  human 2026-09-24 "x"'], 1)).toEqual(
				[],
			);
		});

		it('pin-change: mid-line does not count', () => {
			expect(checksOf(run([SETTINGS, 'see pin-change: human x'], 1))).toEqual([
				'pin',
			]);
		});

		it('a pin count of zero or below needs nothing', () => {
			expect(run([SETTINGS], -1)).toEqual([]);
		});
	});

	describe('boundaries — the word ceiling', () => {
		it('exactly 250 body words pass', () => {
			expect(run([SETTINGS, '', words(240)], 0)).toEqual([]);
		});

		it('251 body words are an error', () => {
			expect(run([SETTINGS, '', words(241)], 0)).toMatchObject([
				{ check: 'word-ceiling', severity: 'error' },
			]);
		});

		it('a tab separates body words', () => {
			expect(checksOf(run([SETTINGS, `${words(240)}\tword`], 0))).toEqual([
				'word-ceiling',
			]);
		});

		it('leading whitespace adds no body words', () => {
			expect(run([SETTINGS, '', `   ${words(240)}`], 0)).toEqual([]);
		});

		it("leading whitespace on the body's first line adds no body words", () => {
			expect(run([`   ${words(240)}`, '', SETTINGS], 0)).toEqual([]);
		});

		it("the subject paragraph's second line counts as body words", () => {
			expect(
				checksOf(runWithSubject(['add: a thing', words(241)], [SETTINGS])),
			).toEqual(['word-ceiling']);
		});

		it("the subject paragraph's lines after its first are all counted", () => {
			expect(
				checksOf(
					runWithSubject(['add: a thing', words(120), words(121)], [SETTINGS]),
				),
			).toEqual(['word-ceiling']);
		});

		it("the subject paragraph's first line is never counted", () => {
			expect(
				runWithSubject([`add: ${words(300)}`], [SETTINGS, '', words(240)]),
			).toEqual([]);
		});

		it('the word-ceiling finding names the ceiling', () => {
			expect(run([SETTINGS, '', words(241)], 0)[0]?.message).toContain('250');
		});
	});
});

function run(body: string[], pinCount: number) {
	return runChecks({
		message: { subject: 'add: a thing', body },
		pinCount,
		messageFile: MESSAGE_FILE,
	});
}

function runWithSubject(subjectLines: string[], body: string[]) {
	return runChecks({
		message: { subject: subjectLines.join(' '), subjectLines, body },
		pinCount: 0,
		messageFile: MESSAGE_FILE,
	});
}

function checksOf(findings: { check: string }[]): string[] {
	return findings.map((finding) => finding.check);
}

function copiedFix(): string {
	return (run([], 0)[0]?.message ?? '').slice(FIX_PREFIX.length);
}

function words(count: number): string {
	return Array.from({ length: count }, () => 'word').join(' ');
}

// WHY 240 + 10: the settings line below is ten whitespace-separated tokens,
// and body words count it like any other line.
const SETTINGS = 'work: software · twin-doc: none · ddd: on · prospective';
const OTHER_SETTINGS =
	'work: software · twin-doc: none · ddd: on · tests: full · review: fresh · security: trace · prospective';
const MESSAGE_FILE = '.git/COMMIT_EDITMSG';
const FIX_PREFIX = 'no settings line in the body; add one: ';
const FIX_FORM =
	"work: software · twin-doc: <the module's standing value, or none> · ddd: on · tests: full · review: <the session's alias> · security: off · prospective (the human's dials, an unset one at its default)";
