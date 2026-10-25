import fc from 'fast-check';
import { describe, expect, it } from 'vitest';

import mintBranch from '../mint-branch.js';

describe.skip('mintBranch — properties', () => {
	it('items has one entry per given piece', () => {
		fc.assert(
			fc.property(
				fc.array(
					fc.record({
						kind: fc.constant('copied' as const),
						sexp: fc.stringMatching(/^[a-zλ.']{1,4}$/),
						from: fc.constant('$.0.1'),
						flag: fc.constant(null),
					}),
					{ maxLength: 8 },
				),
				(items) => {
					expect(
						mintBranch(items, { from: '$.0', rule: null }).items,
					).toHaveLength(items.length);
				},
			),
		);
	});

	it('the item at each index is the given piece, by reference', () => {
		fc.assert(
			fc.property(
				fc
					.array(
						fc.record({
							kind: fc.constant('minted' as const),
							text: fc.stringMatching(/^[a-z]{1,4}$/),
							origin: fc.constant({ from: '$.0', rule: 'let' as const }),
						}),
						{ minLength: 1, maxLength: 8 },
					)
					.chain((items) =>
						fc.tuple(fc.constant(items), fc.nat({ max: items.length - 1 })),
					),
				([items, index]) => {
					expect(
						mintBranch(items, { from: '$.0', rule: 'let' }).items[index],
					).toBe(items[index]);
				},
			),
		);
	});

	it("items is never the caller's array", () => {
		fc.assert(
			fc.property(
				fc.array(
					fc.record({
						kind: fc.constant('copied' as const),
						sexp: fc.stringMatching(/^[a-z]{1,4}$/),
						from: fc.constant('$.0.1'),
						flag: fc.constant(null),
					}),
					{ maxLength: 8 },
				),
				(items) => {
					expect(mintBranch(items, { from: '$.0', rule: null }).items).not.toBe(
						items,
					);
				},
			),
		);
	});
});
