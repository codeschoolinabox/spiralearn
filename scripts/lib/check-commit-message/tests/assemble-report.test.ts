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
});

function finding(
	check: 'settings-line' | 'pin' | 'word-ceiling',
	severity: 'error' | 'advisory',
	message: string,
) {
	return { path: '.git/COMMIT_EDITMSG', line: null, check, severity, message };
}
