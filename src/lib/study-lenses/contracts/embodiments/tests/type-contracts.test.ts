/**
 * Type-contract assertions for the embodiment kind (type-level claims,
 * enforced by tsc — an unused @ts-expect-error is itself a compile error).
 * Behavioural claims — a guard accepts its own build's facts, a build never
 * throws, published data is frozen — are the conformance suite's to pin, not
 * this file's.
 */

import { describe, expect, it } from 'vitest';

import type { BarringEdge } from '../types.js';

describe('type-contracts', () => {
	describe('the stage cause and the barring edge', () => {
		it('rejects an edge without its cause', () => {
			// @ts-expect-error — an edge is the first barred phase and the cause together
			const wrong: BarringEdge = { from: 'ast' };
			expect(wrong.from).toBe('ast');
		});
	});
});
