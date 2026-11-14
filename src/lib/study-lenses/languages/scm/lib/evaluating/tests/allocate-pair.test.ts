import { describe, expect, it } from 'vitest';

import allocatePair from '../allocate-pair.js';
import type Heap from '../types/heap.js';

describe('allocatePair', () => {
	describe('zero — the first pair of a run', () => {
		it('an empty heap → ref 0', () => {
			expect(
				allocatePair([], { type: 'empty-list' }, { type: 'empty-list' }),
			).toStrictEqual({ type: 'pair', id: 0 });
		});

		it('an empty heap → one cell after', () => {
			const heap: Heap = [];
			allocatePair(heap, { type: 'empty-list' }, { type: 'empty-list' });
			expect(heap).toHaveLength(1);
		});
	});

	describe('one — the cell holds what was given', () => {
		it('the cell at the ref holds car and cdr', () => {
			const heap: Heap = [];
			const reference = allocatePair(
				heap,
				{ type: 'exact-integer', value: 1n },
				{ type: 'empty-list' },
			);
			expect(heap[reference.id]).toStrictEqual({
				car: { type: 'exact-integer', value: 1n },
				cdr: { type: 'empty-list' },
			});
		});

		it("a machine's procedure as car is the object passed, not a copy", () => {
			const heap: Heap<{ readonly type: 'compound' }> = [];
			const procedure = { type: 'compound' } as const;
			const reference = allocatePair(heap, procedure, { type: 'empty-list' });
			expect(heap[reference.id]?.car).toBe(procedure);
		});

		it("a machine's procedure as cdr is the object passed, not a copy", () => {
			const heap: Heap<{ readonly type: 'compound' }> = [];
			const procedure = { type: 'compound' } as const;
			const reference = allocatePair(heap, { type: 'empty-list' }, procedure);
			expect(heap[reference.id]?.cdr).toBe(procedure);
		});
	});

	describe('many — ids follow the heap', () => {
		it('a heap of three → ref 3', () => {
			const heap: Heap = [
				{ car: { type: 'empty-list' }, cdr: { type: 'empty-list' } },
				{ car: { type: 'empty-list' }, cdr: { type: 'empty-list' } },
				{ car: { type: 'empty-list' }, cdr: { type: 'empty-list' } },
			];
			expect(
				allocatePair(heap, { type: 'empty-list' }, { type: 'empty-list' }).id,
			).toBe(3);
		});

		it('a pair may hold another pair', () => {
			const heap: Heap = [];
			const inner = allocatePair(
				heap,
				{ type: 'exact-integer', value: 2n },
				{ type: 'empty-list' },
			);
			const outer = allocatePair(
				heap,
				{ type: 'exact-integer', value: 1n },
				inner,
			);
			expect(heap[outer.id]?.cdr).toStrictEqual({ type: 'pair', id: 0 });
		});

		it('equal arguments twice → two distinct ids', () => {
			const heap: Heap = [];
			const first = allocatePair(
				heap,
				{ type: 'empty-list' },
				{ type: 'empty-list' },
			);
			const second = allocatePair(
				heap,
				{ type: 'empty-list' },
				{ type: 'empty-list' },
			);
			expect(second.id).not.toBe(first.id);
		});

		it('equal arguments twice → two distinct cells', () => {
			const heap: Heap = [];
			allocatePair(heap, { type: 'empty-list' }, { type: 'empty-list' });
			allocatePair(heap, { type: 'empty-list' }, { type: 'empty-list' });
			expect(heap[1]).not.toBe(heap[0]);
		});
	});

	describe('interfaces — only the heap is written', () => {
		it('an existing cell is the same object after', () => {
			const cell = {
				car: { type: 'boolean', value: true },
				cdr: { type: 'empty-list' },
			} as const;
			const heap: Heap = [cell];
			allocatePair(heap, { type: 'empty-list' }, { type: 'empty-list' });
			expect(heap[0]).toBe(cell);
		});

		it('an existing cell keeps its contents', () => {
			const heap: Heap = [
				{ car: { type: 'boolean', value: true }, cdr: { type: 'empty-list' } },
			];
			allocatePair(heap, { type: 'empty-list' }, { type: 'empty-list' });
			expect(heap[0]).toStrictEqual({
				car: { type: 'boolean', value: true },
				cdr: { type: 'empty-list' },
			});
		});

		it('the ref returned is frozen', () => {
			const reference = allocatePair(
				[],
				{ type: 'empty-list' },
				{ type: 'empty-list' },
			);
			expect(Object.isFrozen(reference)).toBe(true);
		});

		it('the heap is not frozen: allocation appends to it', () => {
			const heap: Heap = [];
			allocatePair(heap, { type: 'empty-list' }, { type: 'empty-list' });
			expect(Object.isFrozen(heap)).toBe(false);
		});

		it('car and cdr are not frozen: the cell holds them as given', () => {
			const car = { type: 'boolean', value: true } as const;
			const cdr = { type: 'empty-list' } as const;
			allocatePair([], car, cdr);
			expect(Object.isFrozen(car)).toBe(false);
			expect(Object.isFrozen(cdr)).toBe(false);
		});
	});

	describe.skip('interfaces — the cell is frozen at birth', () => {
		it('the new cell is frozen', () => {
			const heap: Heap = [];
			allocatePair(heap, { type: 'empty-list' }, { type: 'empty-list' });
			expect(Object.isFrozen(heap[0])).toBe(true);
		});
	});
});
