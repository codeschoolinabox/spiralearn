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
				run(
					['work: software - twin-doc: machine - ceremony: full - prospective'],
					0,
				),
			).toEqual([]);
		});

		it('a missing settings line is an error', () => {
			expect(run([], 0)[0]?.severity).toBe('error');
		});

		it.skip('the settings-line fix shows the full form with every dial at its default', () => {
			expect(run([], 0)[0]?.message).toContain(
				"work: software · twin-doc: <the module's standing value, or none> · ddd: on · tests: full · review: fresh · security: trace · prospective (the human's dials, an unset one at its default)",
			);
		});

		it.skip('the settings-line fix names no ceremony level', () => {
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

		it('251 body words are an advisory', () => {
			expect(run([SETTINGS, '', words(241)], 0)).toMatchObject([
				{ check: 'word-ceiling', severity: 'advisory' },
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

		it('the word-ceiling advisory names the ceiling', () => {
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

function checksOf(findings: { check: string }[]): string[] {
	return findings.map((finding) => finding.check);
}

function words(count: number): string {
	return Array.from({ length: count }, () => 'word').join(' ');
}

// WHY 240 + 10: the settings line below is ten whitespace-separated tokens,
// and body words count it like any other line.
const SETTINGS =
	'work: software · twin-doc: none · ceremony: medium · prospective';
const MESSAGE_FILE = '.git/COMMIT_EDITMSG';
