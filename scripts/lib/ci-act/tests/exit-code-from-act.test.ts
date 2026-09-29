import { describe, expect, it } from 'vitest';
import exitCodeFromAct from '../exit-code-from-act.mjs';

describe('exitCodeFromAct', () => {
	describe('zero', () => {
		it.skip('act exiting 0 is a passing job', () => {
			expect(exitCodeFromAct({ status: 0, signal: null })).toBe(0);
		});
	});

	describe('one', () => {
		it.skip('act exiting 1 is a failed job', () => {
			expect(exitCodeFromAct({ status: 1, signal: null })).toBe(1);
		});
	});

	describe('boundaries', () => {
		it.skip('act exiting 2 is still 1, never the preflight code', () => {
			expect(exitCodeFromAct({ status: 2, signal: null })).toBe(1);
		});

		it.skip('act killed by a signal is 1', () => {
			expect(exitCodeFromAct({ status: null, signal: 'SIGINT' })).toBe(1);
		});
	});
});
