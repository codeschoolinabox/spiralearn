import fc from 'fast-check';
import { describe, expect, it } from 'vitest';

import allocatePair from '../allocate-pair.js';
import type Heap from '../types/heap.js';

describe.skip('allocatePair — properties', () => {
	it('the ref is the heap length before the call', () => {
		fc.assert(
			fc.property(fc.nat({ max: 50 }), (size) => {
				const heap: Heap = Array.from({ length: size }, () => ({
					car: { type: 'empty-list' },
					cdr: { type: 'empty-list' },
				}));
				expect(
					allocatePair(heap, { type: 'empty-list' }, { type: 'empty-list' }).id,
				).toBe(size);
			}),
		);
	});

	it('the heap grows by exactly one cell', () => {
		fc.assert(
			fc.property(fc.nat({ max: 50 }), (size) => {
				const heap: Heap = Array.from({ length: size }, () => ({
					car: { type: 'empty-list' },
					cdr: { type: 'empty-list' },
				}));
				allocatePair(heap, { type: 'empty-list' }, { type: 'empty-list' });
				expect(heap).toHaveLength(size + 1);
			}),
		);
	});

	it('the new cell holds the car and cdr given', () => {
		fc.assert(
			fc.property(
				fc.nat({ max: 50 }),
				fc.bigInt(),
				fc.string(),
				(size, n, s) => {
					const heap: Heap = Array.from({ length: size }, () => ({
						car: { type: 'empty-list' },
						cdr: { type: 'empty-list' },
					}));
					allocatePair(
						heap,
						{ type: 'exact-integer', value: n },
						{ type: 'string', value: s },
					);
					expect(heap[size]).toStrictEqual({
						car: { type: 'exact-integer', value: n },
						cdr: { type: 'string', value: s },
					});
				},
			),
		);
	});
});
