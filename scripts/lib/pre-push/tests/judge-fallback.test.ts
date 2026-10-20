import { describe, expect, it } from 'vitest';
import judgeFallback from '../judge-fallback.mjs';

describe('judgeFallback', () => {
	describe('zero', () => {
		it.skip('no step outcomes blocks', () => {
			expect(judgeFallback([])).toMatchObject({ exitCode: 1 });
		});

		it.skip('no outcomes → no lines', () => {
			expect(judgeFallback([]).summary).toEqual([]);
		});
	});

	describe('one', () => {
		it.skip('every step passing passes', () => {
			expect(
				judgeFallback([
					{ step: TYPECHECK, outcome: PASSED },
					{ step: LINT, outcome: PASSED },
				]),
			).toMatchObject({ exitCode: 0 });
		});
	});

	describe('many', () => {
		it.skip('a failing blocking step blocks', () => {
			expect(
				judgeFallback([
					{ step: TYPECHECK, outcome: FAILED },
					{ step: BUILD, outcome: null },
				]),
			).toMatchObject({ exitCode: 1 });
		});

		it.skip('a step after the failure is reported not run', () => {
			expect(
				judgeFallback([
					{ step: TYPECHECK, outcome: FAILED },
					{ step: BUILD, outcome: null },
				]).summary[1],
			).toContain('not run');
		});
	});

	describe('boundaries', () => {
		it.skip('a failing non-blocking step passes', () => {
			expect(
				judgeFallback([
					{ step: TYPECHECK, outcome: PASSED },
					{ step: LINT, outcome: FAILED },
				]),
			).toMatchObject({ exitCode: 0 });
		});

		it.skip('a failing non-blocking step is reported as not blocking', () => {
			expect(
				judgeFallback([
					{ step: TYPECHECK, outcome: PASSED },
					{ step: LINT, outcome: FAILED },
				]).summary[1],
			).toContain('not blocking');
		});

		it.skip('a blocking step killed by a signal blocks', () => {
			expect(
				judgeFallback([
					{ step: TYPECHECK, outcome: { status: null, signal: 'SIGINT' } },
				]),
			).toMatchObject({ exitCode: 1 });
		});

		it.skip('a blocking step that did not run blocks', () => {
			expect(
				judgeFallback([
					{ step: TYPECHECK, outcome: PASSED },
					{ step: BUILD, outcome: null },
				]),
			).toMatchObject({ exitCode: 1 });
		});

		it.skip('a non-blocking step that did not run does not block', () => {
			expect(
				judgeFallback([
					{ step: TYPECHECK, outcome: PASSED },
					{ step: LINT, outcome: null },
				]),
			).toMatchObject({ exitCode: 0 });
		});

		it.skip('a status 0 with a signal fails', () => {
			expect(
				judgeFallback([
					{ step: TYPECHECK, outcome: { status: 0, signal: 'SIGTERM' } },
				]),
			).toMatchObject({ exitCode: 1 });
		});

		it.skip('a null status with no signal (a command that never started) fails', () => {
			expect(
				judgeFallback([
					{ step: TYPECHECK, outcome: { status: null, signal: null } },
				]),
			).toMatchObject({ exitCode: 1 });
		});

		it.skip('a negative status fails', () => {
			expect(
				judgeFallback([
					{ step: TYPECHECK, outcome: { status: -2, signal: null } },
				]),
			).toMatchObject({ exitCode: 1 });
		});

		it.skip('a null status with no signal → its command, then failed', () => {
			expect(
				judgeFallback([
					{ step: BUILD, outcome: { status: null, signal: null } },
				]).summary[0],
			).toBe('npm run build: failed');
		});

		it.skip('a status 0 with a signal → its command, then failed', () => {
			expect(
				judgeFallback([
					{ step: BUILD, outcome: { status: 0, signal: 'SIGTERM' } },
				]).summary[0],
			).toBe('npm run build: failed');
		});

		it.skip('a non-blocking step killed by a signal → its command, then failed (not blocking)', () => {
			expect(
				judgeFallback([
					{ step: TYPECHECK, outcome: PASSED },
					{ step: LINT, outcome: { status: null, signal: 'SIGINT' } },
				]).summary[1],
			).toBe('npm run lint: failed (not blocking)');
		});

		it.skip('a non-blocking failure beside a blocking pass leaves the code 0', () => {
			expect(
				judgeFallback([
					{ step: LINT, outcome: { status: null, signal: 'SIGINT' } },
					{ step: TYPECHECK, outcome: PASSED },
				]),
			).toMatchObject({ exitCode: 0 });
		});

		it.skip('outcomes with no blocking step block', () => {
			expect(judgeFallback([{ step: LINT, outcome: PASSED }])).toMatchObject({
				exitCode: 1,
			});
		});
	});

	describe('interfaces', () => {
		it.skip('one summary line per step, in step order', () => {
			expect(
				judgeFallback([
					{ step: TYPECHECK, outcome: PASSED },
					{ step: LINT, outcome: FAILED },
					{ step: BUILD, outcome: PASSED },
				]).summary,
			).toHaveLength(3);
		});

		it.skip('a summary line names its step', () => {
			expect(
				judgeFallback([{ step: TYPECHECK, outcome: PASSED }]).summary[0],
			).toContain('npm run typecheck');
		});

		describe('summary lines', () => {
			it.skip('a passing step → its command, then passed', () => {
				expect(
					judgeFallback([{ step: TYPECHECK, outcome: PASSED }]).summary[0],
				).toBe('npm run typecheck: passed');
			});

			it.skip('a passing non-blocking step → its command, then passed', () => {
				expect(
					judgeFallback([
						{ step: TYPECHECK, outcome: PASSED },
						{ step: LINT, outcome: PASSED },
					]).summary[1],
				).toBe('npm run lint: passed');
			});

			it.skip('a failing blocking step → its command, then failed', () => {
				expect(
					judgeFallback([{ step: BUILD, outcome: FAILED }]).summary[0],
				).toBe('npm run build: failed');
			});

			it.skip('a blocking step killed by a signal → its command, then failed', () => {
				expect(
					judgeFallback([
						{ step: BUILD, outcome: { status: null, signal: 'SIGTERM' } },
					]).summary[0],
				).toBe('npm run build: failed');
			});

			it.skip('a failing non-blocking step → its command, then failed (not blocking)', () => {
				expect(
					judgeFallback([
						{ step: TYPECHECK, outcome: PASSED },
						{ step: LINT, outcome: FAILED },
					]).summary[1],
				).toBe('npm run lint: failed (not blocking)');
			});

			it.skip('a blocking step that did not run → its command, then not run', () => {
				expect(
					judgeFallback([
						{ step: TYPECHECK, outcome: FAILED },
						{ step: BUILD, outcome: null },
					]).summary[1],
				).toBe('npm run build: not run');
			});

			it.skip('a non-blocking step that did not run → its command, then not run', () => {
				expect(
					judgeFallback([
						{ step: TYPECHECK, outcome: FAILED },
						{ step: LINT, outcome: null },
					]).summary[1],
				).toBe('npm run lint: not run');
			});

			it.skip('lines keep the order of the outcomes given', () => {
				expect(
					judgeFallback([
						{ step: BUILD, outcome: PASSED },
						{ step: TYPECHECK, outcome: PASSED },
					]).summary,
				).toEqual(['npm run build: passed', 'npm run typecheck: passed']);
			});
		});
	});
});

const TYPECHECK = { command: ['npm', 'run', 'typecheck'], blocking: true };
const LINT = { command: ['npm', 'run', 'lint'], blocking: false };
const BUILD = { command: ['npm', 'run', 'build'], blocking: true };
const PASSED = { status: 0, signal: null };
const FAILED = { status: 1, signal: null };
