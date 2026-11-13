import fc from 'fast-check';
import { describe, expect, it } from 'vitest';

import allocatePair from '../allocate-pair.js';
import type Heap from '../types/heap.js';
import type Value from '../types/value.js';
import writeValue from '../write-value.js';

const noProcedure = (): string => {
	throw new Error('no machine procedure in this test');
};

/** The double a written inexact real reads back as, MIT's dropped zero restored. */
const readBack = (text: string): number =>
	Number(text.replace(/^(-?)\./, (_match, sign: string) => `${sign}0.`));

describe.skip('writeValue — properties', () => {
	it('a finite inexact real reads back as the same double', () => {
		fc.assert(
			fc.property(fc.double({ noNaN: true, noDefaultInfinity: true }), (x) => {
				const text = writeValue(
					{ type: 'inexact-real', value: x },
					[],
					noProcedure,
				);
				expect(Object.is(readBack(text), x)).toBe(true);
			}),
		);
	});

	it('an inexact real is written with a point or an exponent, never as an integer', () => {
		fc.assert(
			fc.property(fc.double({ noNaN: true, noDefaultInfinity: true }), (x) => {
				const text = writeValue(
					{ type: 'inexact-real', value: x },
					[],
					noProcedure,
				);
				expect(/[.e]/.test(text)).toBe(true);
				expect(/^-?0\d/.test(text)).toBe(false);
			}),
		);
	});

	it('an exact integer is written in decimal', () => {
		fc.assert(
			fc.property(fc.bigInt(), (n) => {
				expect(
					writeValue({ type: 'exact-integer', value: n }, [], noProcedure),
				).toBe(n.toString());
			}),
		);
	});

	it('a proper list of exact integers is its elements, space-separated, in parentheses', () => {
		fc.assert(
			fc.property(fc.array(fc.bigInt(), { maxLength: 8 }), (ns) => {
				const heap: Heap = [];
				let list: Value = { type: 'empty-list' };
				for (const n of ns.toReversed()) {
					list = allocatePair(heap, { type: 'exact-integer', value: n }, list);
				}
				expect(writeValue(list, heap, noProcedure)).toBe(
					`(${ns.map(String).join(' ')})`,
				);
			}),
		);
	});
});
