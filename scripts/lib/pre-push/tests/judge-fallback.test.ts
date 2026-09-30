import { describe, expect, it } from 'vitest';
import judgeFallback from '../judge-fallback.mjs';

describe('judgeFallback', () => {
	describe('zero', () => {
		it.skip('no step outcomes blocks', () => {
			expect(judgeFallback([])).toMatchObject({ exitCode: 1 });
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
	});
});

const TYPECHECK = { command: ['npm', 'run', 'typecheck'], blocking: true };
const LINT = { command: ['npm', 'run', 'lint'], blocking: false };
const BUILD = { command: ['npm', 'run', 'build'], blocking: true };
const PASSED = { status: 0, signal: null };
const FAILED = { status: 1, signal: null };
