import { describe, expect, it } from 'vitest';
import outcomeFromDryRun from '../outcome-from-dry-run.mjs';

describe('outcomeFromDryRun', () => {
	describe('zero', () => {
		it.skip('exit 0 passed', () => {
			expect(outcomeFromDryRun({ status: 0, signal: null })).toBe('passed');
		});
	});

	describe('one', () => {
		it.skip('exit 1 failed', () => {
			expect(outcomeFromDryRun({ status: 1, signal: null })).toBe('failed');
		});

		it.skip('exit 2 did not run', () => {
			expect(outcomeFromDryRun({ status: 2, signal: null })).toBe('not-run');
		});

		it.skip('exit 3 refused', () => {
			expect(outcomeFromDryRun({ status: 3, signal: null })).toBe('refused');
		});
	});

	describe('boundaries', () => {
		it.skip('a status it does not name failed, never passed', () => {
			expect(outcomeFromDryRun({ status: 4, signal: null })).toBe('failed');
		});

		it.skip('a death by signal failed', () => {
			expect(outcomeFromDryRun({ status: null, signal: 'SIGKILL' })).toBe(
				'failed',
			);
		});

		it.skip('a signal decides over a 0 status', () => {
			expect(outcomeFromDryRun({ status: 0, signal: 'SIGTERM' })).toBe(
				'failed',
			);
		});

		it.skip('a signal decides over a 2 status, so it never falls back', () => {
			expect(outcomeFromDryRun({ status: 2, signal: 'SIGTERM' })).toBe(
				'failed',
			);
		});
	});
});
