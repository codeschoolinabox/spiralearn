import fc from 'fast-check';
import { describe, expect, it } from 'vitest';

import writeValue from '../../evaluating/write-value.js';
import type EnvironmentValue from '../types/environment-value.js';
import writeEnvironmentValue from '../write-environment-value.js';

// WHY two heap shapes: a cell pointing only at lower ids can share but never
// cycle, so the shelf's printer is a trustworthy oracle for it; a cell
// pointing anywhere may cycle, where only the label rules can be checked.
const slot = (below: number): fc.Arbitrary<EnvironmentValue> =>
	below === 0
		? fc.oneof(
				fc.integer({ min: -9, max: 9 }).map((n) => ({
					type: 'exact-integer' as const,
					value: BigInt(n),
				})),
				fc.constant({ type: 'empty-list' as const }),
			)
		: fc.oneof(
				fc.integer({ min: -9, max: 9 }).map((n) => ({
					type: 'exact-integer' as const,
					value: BigInt(n),
				})),
				fc.constant({ type: 'empty-list' as const }),
				fc.nat({ max: below - 1 }).map((id) => ({ type: 'pair' as const, id })),
			);

const acyclicHeap = () =>
	fc
		.integer({ min: 1, max: 12 })
		.chain((size) =>
			fc.tuple(
				...Array.from({ length: size }, (_, id) =>
					fc.record(
						{ car: slot(id), cdr: slot(id) },
						{ noNullPrototype: true },
					),
				),
			),
		);

const anyHeap = () =>
	fc
		.integer({ min: 1, max: 12 })
		.chain((size) =>
			fc.array(
				fc.record(
					{ car: slot(size), cdr: slot(size) },
					{ noNullPrototype: true },
				),
				{ minLength: size, maxLength: size },
			),
		);

describe.skip('writeEnvironmentValue — properties', () => {
	it("a heap with no cycle is written as the shelf's printer writes it", () => {
		fc.assert(
			fc.property(acyclicHeap(), (heap) => {
				const root: EnvironmentValue = { type: 'pair', id: heap.length - 1 };
				expect(writeEnvironmentValue(root, heap, [])).toBe(
					writeValue(root, heap, () => ''),
				);
			}),
		);
	});

	it('labels are defined once each, numbered 0, 1, … in the order written', () => {
		fc.assert(
			fc.property(anyHeap(), (heap) => {
				const text = writeEnvironmentValue({ type: 'pair', id: 0 }, heap, []);
				const defined = Array.from(text.matchAll(/#(\d+)=/g), (match) =>
					Number(match[1]),
				);
				expect(defined).toStrictEqual(defined.map((_, index) => index));
			}),
		);
	});

	it('every label used is defined before its first use', () => {
		fc.assert(
			fc.property(anyHeap(), (heap) => {
				const text = writeEnvironmentValue({ type: 'pair', id: 0 }, heap, []);
				const used = Array.from(text.matchAll(/#(\d+)#/g));
				expect(
					used.every((match) =>
						text.slice(0, match.index).includes(`#${match[1]}=`),
					),
				).toBe(true);
			}),
		);
	});

	it('the heap is never written', () => {
		fc.assert(
			fc.property(anyHeap(), (heap) => {
				const before = structuredClone(heap);
				writeEnvironmentValue({ type: 'pair', id: 0 }, heap, []);
				expect(heap).toStrictEqual(before);
			}),
		);
	});
});
