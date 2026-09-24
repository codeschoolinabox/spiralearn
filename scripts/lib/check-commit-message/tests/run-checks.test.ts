import { describe, expect, it } from 'vitest';
import runChecks from '../run-checks.mjs';

describe('runChecks', () => {
	describe('zero', () => {
		it.skip('an empty body fails only the settings-line check', () => {
			expect(checksOf(run([], 0))).toEqual(['settings-line']);
		});
	});

	describe('one', () => {
		it.skip('a settings line and no pin removal pass every check', () => {
			expect(run([SETTINGS], 0)).toEqual([]);
		});

		it.skip('a missing settings line is an error', () => {
			expect(run([], 0)[0]?.severity).toBe('error');
		});

		it.skip("the settings-line fix leaves the human's ceremony level open", () => {
			expect(run([], 0)[0]?.message).toContain("<the human's level, or unset>");
		});

		it.skip('every finding names the message file, with no line', () => {
			expect(run([], 0)[0]).toMatchObject({ path: MESSAGE_FILE, line: null });
		});
	});

	describe('many', () => {
		it.skip('findings come in settings-line, pin, word-ceiling order', () => {
			expect(checksOf(run([words(251)], 1))).toEqual([
				'settings-line',
				'pin',
				'word-ceiling',
			]);
		});
	});

	describe('boundaries — the pin check', () => {
		it.skip('a pin removal without a pin-change line is an error', () => {
			expect(run([SETTINGS], 1)).toMatchObject([
				{ check: 'pin', severity: 'error' },
			]);
		});

		it.skip('the pin fix asks for the human sign-off, cited', () => {
			expect(run([SETTINGS], 1)[0]?.message).toContain('sign-off');
		});

		it.skip('a pin-change line naming the ruling passes', () => {
			expect(
				run([SETTINGS, 'pin-change: human 2026-09-24 "the rule changed"'], 1),
			).toEqual([]);
		});

		it.skip('an indented pin-change line passes', () => {
			expect(run([SETTINGS, '  pin-change: human 2026-09-24 "x"'], 1)).toEqual(
				[],
			);
		});

		it.skip('a bare pin-change: with nothing after it does not count', () => {
			expect(checksOf(run([SETTINGS, 'pin-change:'], 1))).toEqual(['pin']);
		});

		it.skip('pin-change: mid-line does not count', () => {
			expect(checksOf(run([SETTINGS, 'see pin-change: human x'], 1))).toEqual([
				'pin',
			]);
		});

		it.skip('a pin count of zero or below needs nothing', () => {
			expect(run([SETTINGS], -1)).toEqual([]);
		});
	});

	describe('boundaries — the word ceiling', () => {
		it.skip('exactly 250 body words pass', () => {
			expect(run([SETTINGS, '', words(240)], 0)).toEqual([]);
		});

		it.skip('251 body words are an advisory', () => {
			expect(run([SETTINGS, '', words(241)], 0)).toMatchObject([
				{ check: 'word-ceiling', severity: 'advisory' },
			]);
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
