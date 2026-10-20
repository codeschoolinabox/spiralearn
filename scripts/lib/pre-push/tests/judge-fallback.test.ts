import { describe, expect, it } from 'vitest';
import judgeFallback from '../judge-fallback.mjs';

describe('judgeFallback', () => {
	describe('zero', () => {
		it('no step outcomes blocks', () => {
			expect(judgeFallback([])).toMatchObject({ exitCode: 1 });
		});

		it('no outcomes → no lines', () => {
			expect(judgeFallback([]).summary).toEqual([]);
		});
	});

	describe('one', () => {
		it('every step passing passes', () => {
			expect(
				judgeFallback([
					{ step: TYPECHECK, outcome: PASSED },
					{ step: LINT, outcome: PASSED },
				]),
			).toMatchObject({ exitCode: 0 });
		});
	});

	describe('many', () => {
		it('a failing blocking step blocks', () => {
			expect(
				judgeFallback([
					{ step: TYPECHECK, outcome: FAILED },
					{ step: BUILD, outcome: null },
				]),
			).toMatchObject({ exitCode: 1 });
		});

		it('a step after the failure is reported not run', () => {
			expect(
				judgeFallback([
					{ step: TYPECHECK, outcome: FAILED },
					{ step: BUILD, outcome: null },
				]).summary[1],
			).toContain('not run');
		});
	});

	describe('boundaries', () => {
		it('a failing non-blocking step passes', () => {
			expect(
				judgeFallback([
					{ step: TYPECHECK, outcome: PASSED },
					{ step: LINT, outcome: FAILED },
				]),
			).toMatchObject({ exitCode: 0 });
		});

		it('a failing non-blocking step is reported as not blocking', () => {
			expect(
				judgeFallback([
					{ step: TYPECHECK, outcome: PASSED },
					{ step: LINT, outcome: FAILED },
				]).summary[1],
			).toContain('not blocking');
		});

		it('a blocking step killed by a signal blocks', () => {
			expect(
				judgeFallback([
					{ step: TYPECHECK, outcome: { status: null, signal: 'SIGINT' } },
				]),
			).toMatchObject({ exitCode: 1 });
		});

		it('a blocking step that did not run blocks', () => {
			expect(
				judgeFallback([
					{ step: TYPECHECK, outcome: PASSED },
					{ step: BUILD, outcome: null },
				]),
			).toMatchObject({ exitCode: 1 });
		});

		it('a non-blocking step that did not run does not block', () => {
			expect(
				judgeFallback([
					{ step: TYPECHECK, outcome: PASSED },
					{ step: LINT, outcome: null },
				]),
			).toMatchObject({ exitCode: 0 });
		});

		it('a status 0 with a signal fails', () => {
			expect(
				judgeFallback([
					{ step: TYPECHECK, outcome: { status: 0, signal: 'SIGTERM' } },
				]),
			).toMatchObject({ exitCode: 1 });
		});

		it('a null status with no signal (a command that never started) fails', () => {
			expect(
				judgeFallback([
					{ step: TYPECHECK, outcome: { status: null, signal: null } },
				]),
			).toMatchObject({ exitCode: 1 });
		});

		it('a negative status fails', () => {
			expect(
				judgeFallback([
					{ step: TYPECHECK, outcome: { status: -2, signal: null } },
				]),
			).toMatchObject({ exitCode: 1 });
		});

		it('a null status with no signal → its command, then failed', () => {
			expect(
				judgeFallback([
					{ step: BUILD, outcome: { status: null, signal: null } },
				]).summary[0],
			).toBe('npm run build: failed');
		});

		it('a status 0 with a signal → its command, then failed', () => {
			expect(
				judgeFallback([
					{ step: BUILD, outcome: { status: 0, signal: 'SIGTERM' } },
				]).summary[0],
			).toBe('npm run build: failed');
		});

		it('a non-blocking step killed by a signal → its command, then failed (not blocking)', () => {
			expect(
				judgeFallback([
					{ step: TYPECHECK, outcome: PASSED },
					{ step: LINT, outcome: { status: null, signal: 'SIGINT' } },
				]).summary[1],
			).toBe('npm run lint: failed (not blocking)');
		});

		it('a non-blocking failure beside a blocking pass leaves the code 0', () => {
			expect(
				judgeFallback([
					{ step: LINT, outcome: { status: null, signal: 'SIGINT' } },
					{ step: TYPECHECK, outcome: PASSED },
				]),
			).toMatchObject({ exitCode: 0 });
		});

		it('outcomes with no blocking step block', () => {
			expect(judgeFallback([{ step: LINT, outcome: PASSED }])).toMatchObject({
				exitCode: 1,
			});
		});
	});

	describe('interfaces', () => {
		it('one summary line per step, in step order', () => {
			expect(
				judgeFallback([
					{ step: TYPECHECK, outcome: PASSED },
					{ step: LINT, outcome: FAILED },
					{ step: BUILD, outcome: PASSED },
				]).summary,
			).toHaveLength(3);
		});

		it('a summary line names its step', () => {
			expect(
				judgeFallback([{ step: TYPECHECK, outcome: PASSED }]).summary[0],
			).toContain('npm run typecheck');
		});

		describe('summary lines', () => {
			it('a passing step → its command, then passed', () => {
				expect(
					judgeFallback([{ step: TYPECHECK, outcome: PASSED }]).summary[0],
				).toBe('npm run typecheck: passed');
			});

			it('a passing non-blocking step → its command, then passed', () => {
				expect(
					judgeFallback([
						{ step: TYPECHECK, outcome: PASSED },
						{ step: LINT, outcome: PASSED },
					]).summary[1],
				).toBe('npm run lint: passed');
			});

			it('a failing blocking step → its command, then failed', () => {
				expect(
					judgeFallback([{ step: BUILD, outcome: FAILED }]).summary[0],
				).toBe('npm run build: failed');
			});

			it('a blocking step killed by a signal → its command, then failed', () => {
				expect(
					judgeFallback([
						{ step: BUILD, outcome: { status: null, signal: 'SIGTERM' } },
					]).summary[0],
				).toBe('npm run build: failed');
			});

			it('a failing non-blocking step → its command, then failed (not blocking)', () => {
				expect(
					judgeFallback([
						{ step: TYPECHECK, outcome: PASSED },
						{ step: LINT, outcome: FAILED },
					]).summary[1],
				).toBe('npm run lint: failed (not blocking)');
			});

			it('a blocking step that did not run → its command, then not run', () => {
				expect(
					judgeFallback([
						{ step: TYPECHECK, outcome: FAILED },
						{ step: BUILD, outcome: null },
					]).summary[1],
				).toBe('npm run build: not run');
			});

			it('a non-blocking step that did not run → its command, then not run', () => {
				expect(
					judgeFallback([
						{ step: TYPECHECK, outcome: FAILED },
						{ step: LINT, outcome: null },
					]).summary[1],
				).toBe('npm run lint: not run');
			});

			it('lines keep the order of the outcomes given', () => {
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
