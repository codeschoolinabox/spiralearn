/**
 * Type-contract assertions for the kind's contract (type-level claims,
 * live-green, enforced by tsc — an unused @ts-expect-error is itself a
 * compile error). Semantic claims the type system cannot see —
 * result-never-rejects, creation-inert — are the execution-handle library's
 * behavioral suite's to pin, not this file's.
 */

import { describe, expect, it } from 'vitest';

import type {
	EvaluationOutcome,
	EvaluatorRefusal,
	Execution,
	ExecutionBase,
	PendingInteraction,
} from '../types.js';

describe('type-contracts', () => {
	describe('the refusal shape', () => {
		it('accepts a minimal refusal literal', () => {
			const refusal: EvaluatorRefusal = {
				refused: true,
				reason: 'no worker in this environment',
			};
			expect(refusal.refused).toBe(true);
		});

		it('rejects a refusal whose flag is false', () => {
			// @ts-expect-error — refused is the literal true; false is not a refusal
			const wrong: EvaluatorRefusal = { refused: false, reason: 'nope' };
			expect(wrong.reason).toBe('nope');
		});

		it('discriminates a refusal from a handle by the refused flag', () => {
			const answer: ExecutionBase<number> | EvaluatorRefusal = {
				refused: true,
				reason: 'no shared memory',
			};
			const reason = 'refused' in answer ? answer.reason : null;
			expect(reason).toBe('no shared memory');
		});
	});

	describe('the handle lattice', () => {
		it('a widened streaming handle is assignable to Execution and the base', () => {
			type WidenedHandle = Execution<string, number> & {
				readonly fail: (reason?: unknown) => void;
				readonly code: string;
			};
			const handle = {} as WidenedHandle;
			const asExecution: Execution<string, number> = handle;
			const asBase: ExecutionBase<number> = handle;
			expect(asExecution).toBe(asBase);
		});

		it('a settle-only handle satisfies the base but not the streaming handle', () => {
			type SettleOnly = ExecutionBase<number> & { readonly code: string };
			const handle = {} as SettleOnly;
			const asBase: ExecutionBase<number> = handle;
			// @ts-expect-error — no AsyncIterable member: a settle-only handle is not an Execution, and the base exists so it never has to sham one
			const asExecution: Execution<string, number> = handle;
			expect(asBase).toBe(asExecution);
		});
	});

	describe('the vocabulary types', () => {
		it('the outcome vocabulary speaks six values', () => {
			const outcomes: ReadonlyArray<EvaluationOutcome> = [
				'complete',
				'cancel',
				'fail',
				'timeout',
				'iteration-limit',
				'error',
			];
			expect(outcomes).toHaveLength(6);
		});

		it("rejects a machinery's settlement spelling on the kind vocabulary", () => {
			// @ts-expect-error — 'completed' is a machinery's seam spelling; the kind's spellings alone are legal on results
			const wrong: EvaluationOutcome = 'completed';
			expect(wrong).toBe('completed');
		});

		it('an evaluator outcome union subsets the kind vocabulary', () => {
			type RunOutcome = Exclude<EvaluationOutcome, 'fail'>;
			const outcome: RunOutcome = 'complete';
			const asKind: EvaluationOutcome = outcome;
			expect(asKind).toBe('complete');
		});

		it('an evaluator may extend the outcome vocabulary in its own types', () => {
			type TracerOutcome = EvaluationOutcome | 'suspended';
			const outcome: TracerOutcome = 'suspended';
			expect(outcome).toBe('suspended');
		});
	});

	describe('the pending-interaction protocol', () => {
		it('a carrying evaluator binds real request and answer shapes', () => {
			type PromptAsk = PendingInteraction<{ readonly message: string }, string>;
			const answers: Array<string> = [];
			const ask: PromptAsk = {
				request: { message: 'your name?' },
				respond: (answer) => answers.push(answer),
			};
			ask.respond('Ada');
			expect(answers).toEqual(['Ada']);
		});
	});
});
