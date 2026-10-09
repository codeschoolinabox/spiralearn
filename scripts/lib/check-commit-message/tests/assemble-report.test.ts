import { describe, expect, it } from 'vitest';
import assembleReport from '../assemble-report.mjs';

describe('assembleReport', () => {
	describe('zero', () => {
		it('no findings pass', () => {
			expect(assembleReport([]).exitCode).toBe(0);
		});

		it('no findings print nothing', () => {
			expect(assembleReport([]).text).toBe('');
		});

		it('no findings report no findings', () => {
			expect(assembleReport([]).findings).toEqual([]);
		});
	});

	describe('one', () => {
		it('an advisory alone passes', () => {
			expect(
				assembleReport([finding('word-ceiling', 'advisory', 'long')]).exitCode,
			).toBe(0);
		});

		it('an advisory is printed', () => {
			expect(
				assembleReport([finding('word-ceiling', 'advisory', 'long')]).text,
			).toContain('long');
		});

		it('an error blocks', () => {
			expect(
				assembleReport([finding('settings-line', 'error', 'missing')]).exitCode,
			).toBe(1);
		});

		it("an error's message is printed", () => {
			expect(
				assembleReport([finding('settings-line', 'error', 'missing')]).text,
			).toContain('missing');
		});

		it('a finding is reported as found', () => {
			expect(
				assembleReport([finding('settings-line', 'error', 'missing')]).findings,
			).toStrictEqual([finding('settings-line', 'error', 'missing')]);
		});
	});

	describe('many', () => {
		it('an error beside an advisory blocks', () => {
			expect(
				assembleReport([
					finding('pin', 'error', 'removed'),
					finding('word-ceiling', 'advisory', 'long'),
				]).exitCode,
			).toBe(1);
		});

		it('an error after an advisory blocks', () => {
			expect(
				assembleReport([
					finding('word-ceiling', 'advisory', 'long'),
					finding('pin', 'error', 'removed'),
				]).exitCode,
			).toBe(1);
		});

		it('every finding is reported, in order', () => {
			expect(
				assembleReport([
					finding('pin', 'error', 'removed'),
					finding('word-ceiling', 'advisory', 'long'),
				]).findings,
			).toStrictEqual([
				finding('pin', 'error', 'removed'),
				finding('word-ceiling', 'advisory', 'long'),
			]);
		});

		it('the text carries every finding, in order', () => {
			expect(
				assembleReport([
					finding('pin', 'error', 'removed'),
					finding('word-ceiling', 'advisory', 'long'),
				]).text,
			).toMatch(/removed[\s\S]*long/);
		});
	});

	describe('interfaces — the escape step', () => {
		it.skip('a message holding U+001B prints no raw U+001B', () => {
			expect(
				assembleReport([finding('ruling-label', 'error', 'a\u001b[31mb')]).text,
			).not.toContain('\u001b');
		});

		it.skip('a message holding U+001B prints it as its \\u{…} escape', () => {
			expect(
				assembleReport([finding('ruling-label', 'error', 'a\u001b[31mb')]).text,
			).toMatch(/a\\u\{1b\}\[31mb/);
		});

		it.skip('a message holding U+202E prints no raw U+202E', () => {
			expect(
				assembleReport([finding('review-line', 'error', 'x\u202ey')]).text,
			).not.toContain('\u202e');
		});

		it.skip('a message holding U+202E prints it as its \\u{…} escape', () => {
			expect(
				assembleReport([finding('review-line', 'error', 'x\u202ey')]).text,
			).toMatch(/x\\u\{202e\}y/);
		});

		it.skip('ordinary text, non-ASCII included, prints unchanged', () => {
			expect(
				assembleReport([
					finding('pin', 'error', 'removed — add pin-change: · "x"'),
				]).text,
			).toBe(
				'error [pin] .git/COMMIT_EDITMSG: removed — add pin-change: · "x"',
			);
		});

		it.skip('a path holding U+001B prints it as its \\u{…} escape', () => {
			expect(
				assembleReport([
					{
						path: 'msg\u001b[31m',
						line: null,
						check: 'settings-line',
						severity: 'error',
						message: 'missing',
					},
				]).text,
			).toBe('error [settings-line] msg\\u{1b}[31m: missing');
		});

		it.skip('the escape changes the text, never the findings handed back', () => {
			expect(
				assembleReport([finding('ruling-label', 'error', 'a\u001bb')]).findings,
			).toStrictEqual([finding('ruling-label', 'error', 'a\u001bb')]);
		});
	});
});

function finding(
	check:
		| 'settings-line'
		| 'pin'
		| 'word-ceiling'
		| 'ruling-label'
		| 'review-line'
		| 'pass-line',
	severity: 'error' | 'advisory',
	message: string,
) {
	return { path: '.git/COMMIT_EDITMSG', line: null, check, severity, message };
}
