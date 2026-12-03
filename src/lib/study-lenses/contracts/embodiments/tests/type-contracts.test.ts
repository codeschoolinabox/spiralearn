/**
 * Type-contract assertions for the embodiment kind (type-level claims,
 * enforced by tsc — an unused @ts-expect-error is itself a compile error).
 * Behavioural claims — a guard accepts its own build's facts, a build never
 * throws, published data is frozen — are the conformance suite's to pin, not
 * this file's.
 */

import { describe, expect, it } from 'vitest';

import type { BarringEdge, EmbodimentModule } from '../types.js';

describe('type-contracts', () => {
	describe('the list of evaluators', () => {
		it.skip('rejects a typed call of a listed evaluator', () => {
			type ListedMain = EmbodimentModule['evaluators'][number]['main'];
			// @ts-expect-error — a listed evaluator's main admits no program, so only an evaluation runs one
			const program: Parameters<ListedMain>[0] = { source: '1 2' };
			expect(program).toEqual({ source: '1 2' });
		});

		it.skip('rejects a typed applicability call of a listed evaluator', () => {
			type ListedApplicability =
				EmbodimentModule['evaluators'][number]['applicability'];
			// @ts-expect-error — a listed evaluator's applicability admits no program
			const program: Parameters<ListedApplicability>[0] = { source: '1 2' };
			expect(program).toEqual({ source: '1 2' });
		});
	});

	describe('the stage cause and the barring edge', () => {
		it('rejects an edge without its cause', () => {
			// @ts-expect-error — an edge is the first barred phase and the cause together
			const wrong: BarringEdge = { from: 'ast' };
			expect(wrong.from).toBe('ast');
		});
	});
});
