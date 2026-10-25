import fc from 'fast-check';
import { describe, expect, it } from 'vitest';

import shuffle from '../shuffle.js';

describe.skip('shuffle — properties', () => {
	it('the result holds each item given exactly once', () => {
		fc.assert(
			fc.property(
				fc.integer({ min: 0, max: 60 }),
				fc.func(fc.double({ min: 0, max: 1, maxExcluded: true, noNaN: true })),
				(n, series) => {
					const items = Array.from({ length: n }, (_, index) => index);
					expect(shuffle(items, series).toSorted((a, b) => a - b)).toEqual(
						items,
					);
				},
			),
		);
	});

	it('the same items and series → the same order', () => {
		fc.assert(
			fc.property(
				fc.array(fc.string({ unit: 'binary' })),
				fc.func(fc.double({ min: 0, max: 1, maxExcluded: true, noNaN: true })),
				(items, series) => {
					expect(shuffle(items, series)).toEqual(shuffle(items, series));
				},
			),
		);
	});

	it('n items → draws 0 to n − 2 are asked for, each once, in order', () => {
		fc.assert(
			fc.property(
				fc.array(fc.integer(), { maxLength: 40 }),
				fc.double({ min: 0, max: 1, maxExcluded: true, noNaN: true }),
				(items, draw) => {
					const asked: number[] = [];
					shuffle(items, (index) => {
						asked.push(index);
						return draw;
					});
					expect(asked).toEqual(
						Array.from(
							{ length: Math.max(0, items.length - 1) },
							(_, index) => index,
						),
					);
				},
			),
		);
	});

	it('a series of draws outside [0, 1) → the same order as a series of zeros', () => {
		fc.assert(
			fc.property(
				fc.array(fc.integer(), { maxLength: 40 }),
				fc.oneof(
					fc.double({ min: 1, noNaN: true }),
					fc.double({ max: -Number.MIN_VALUE, noNaN: true }),
					fc.constantFrom(
						Number.NaN,
						Number.POSITIVE_INFINITY,
						Number.NEGATIVE_INFINITY,
					),
				),
				(items, draw) => {
					expect(shuffle(items, () => draw)).toEqual(shuffle(items, () => 0));
				},
			),
		);
	});
});
