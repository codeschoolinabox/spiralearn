import { describe, expect, it } from 'vitest';
import assembleReport from '../assemble-report.mjs';

describe('assembleReport', () => {
	describe('zero', () => {
		it.skip('no findings pass', () => {
			expect(assembleReport([]).exitCode).toBe(0);
		});

		it.skip('no findings print nothing', () => {
			expect(assembleReport([]).text).toBe('');
		});
	});

	describe('one', () => {
		it.skip('an advisory alone passes', () => {
			expect(
				assembleReport([finding('word-ceiling', 'advisory', 'long')]).exitCode,
			).toBe(0);
		});

		it.skip('an advisory is printed', () => {
			expect(
				assembleReport([finding('word-ceiling', 'advisory', 'long')]).text,
			).toContain('long');
		});

		it.skip('an error blocks', () => {
			expect(
				assembleReport([finding('settings-line', 'error', 'missing')]).exitCode,
			).toBe(1);
		});
	});

	describe('many', () => {
		it.skip('an error beside an advisory blocks', () => {
			expect(
				assembleReport([
					finding('pin', 'error', 'removed'),
					finding('word-ceiling', 'advisory', 'long'),
				]).exitCode,
			).toBe(1);
		});

		it.skip('the text carries every finding, in order', () => {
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
