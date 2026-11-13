import fc from 'fast-check';
import { describe, expect, it } from 'vitest';

import type { Datum } from '../../reading/types.js';
import quoteDatum from '../quote-datum.js';
import type Heap from '../types/heap.js';
import type Value from '../types/value.js';

// WHY no decimals: a decimal's value is parse-number's rule, tested there; the
// properties here are about structure and allocation.
const atom = fc.oneof(
	fc.bigInt().map((n) => ({ k: 'integer' as const, l: n.toString() })),
	fc.string().map((s) => ({ k: 'string' as const, l: s })),
	fc.constantFrom('#t', '#f').map((l) => ({ k: 'boolean' as const, l })),
	fc.stringMatching(/^[a-z][a-z0-9?!-]{0,6}$/).map((l) => ({
		k: 'symbol' as const,
		l,
	})),
);

const { datum } = fc.letrec<{ datum: Datum }>((tie) => ({
	datum: fc.oneof(
		{ depthSize: 'small' },
		atom,
		fc.constant(null),
		fc.tuple(tie('datum'), tie('datum')),
	),
}));

const pairCount = (root: Datum): number => {
	let count = 0;
	const stack: Datum[] = [root];
	while (stack.length > 0) {
		const next = stack.pop();
		if (Array.isArray(next)) {
			const [car, cdr] = next as readonly [Datum, Datum];
			count += 1;
			stack.push(car, cdr);
		}
	}
	return count;
};

/** The datum a value would be written as — the inverse the rules promise. */
const datumOf = (value: Value, heap: Heap): Datum => {
	if (value.type === 'exact-integer') {
		return { k: 'integer', l: value.value.toString() };
	}
	if (value.type === 'string') return { k: 'string', l: value.value };
	if (value.type === 'boolean') {
		return { k: 'boolean', l: value.value ? '#t' : '#f' };
	}
	if (value.type === 'symbol') return { k: 'symbol', l: value.name };
	if (value.type === 'empty-list') return null;
	if (value.type === 'pair') {
		const cell = heap[value.id];
		if (cell === undefined) throw new Error(`no cell ${value.id}`);
		return [datumOf(cell.car, heap), datumOf(cell.cdr, heap)];
	}
	throw new Error(`unexpected value ${value.type}`);
};

describe.skip('quoteDatum — properties', () => {
	it('the value denotes the datum: writing it back gives the datum', () => {
		fc.assert(
			fc.property(datum, fc.nat({ max: 5 }), (d, size) => {
				const heap: Heap = Array.from({ length: size }, () => ({
					car: { type: 'empty-list' },
					cdr: { type: 'empty-list' },
				}));
				expect(datumOf(quoteDatum(d, heap), heap)).toStrictEqual(d);
			}),
		);
	});

	it('no cell is written after it is made: a new cell refers only to older cells, the root last', () => {
		fc.assert(
			fc.property(datum, fc.nat({ max: 5 }), (d, size) => {
				const heap: Heap = Array.from({ length: size }, () => ({
					car: { type: 'empty-list' },
					cdr: { type: 'empty-list' },
				}));
				const value = quoteDatum(d, heap);
				for (const [id, cell] of heap.entries()) {
					for (const slot of [cell.car, cell.cdr]) {
						if (slot.type === 'pair') expect(slot.id).toBeLessThan(id);
					}
				}
				if (value.type === 'pair') expect(value.id).toBe(heap.length - 1);
			}),
		);
	});

	it('one new cell per pair of the datum', () => {
		fc.assert(
			fc.property(datum, fc.nat({ max: 5 }), (d, size) => {
				const heap: Heap = Array.from({ length: size }, () => ({
					car: { type: 'empty-list' },
					cdr: { type: 'empty-list' },
				}));
				quoteDatum(d, heap);
				expect(heap).toHaveLength(size + pairCount(d));
			}),
		);
	});

	it('the cells already on the heap are left as they were', () => {
		fc.assert(
			fc.property(datum, datum, (first, second) => {
				const heap: Heap = [];
				quoteDatum(first, heap);
				const before = structuredClone(heap);
				quoteDatum(second, heap);
				expect(heap.slice(0, before.length)).toStrictEqual(before);
			}),
		);
	});
});
