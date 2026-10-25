import fc from 'fast-check';
import { describe, expect, it } from 'vitest';

import isBindings from '../is-bindings.js';

describe.skip('isBindings — properties', () => {
	it('any list of (leaf init) pairs with non-. names is well formed', () => {
		fc.assert(
			fc.property(
				fc.array(
					fc.tuple(
						fc.oneof(
							fc.constantFrom('#f', 'λ', 'café', 'toString'),
							fc.stringMatching(/^[a-z][a-z0-9?!-]{0,4}$/),
						),
						fc.oneof(
							fc.stringMatching(/^[a-z0-9"]{1,4}$/),
							fc.array(fc.stringMatching(/^[a-z.]{1,3}$/), { maxLength: 3 }),
						),
					),
					{ maxLength: 5 },
				),
				(pairs) => {
					expect(
						isBindings({
							kind: 'copied',
							sexp: pairs,
							from: '$.0.1',
							flag: null,
						}),
					).toBe(true);
				},
			),
		);
	});

	it('one pair given a third item is malformed', () => {
		fc.assert(
			fc.property(
				fc
					.array(
						fc.tuple(
							fc.stringMatching(/^[a-z]{1,4}$/),
							fc.stringMatching(/^\d{1,3}$/),
						),
						{ minLength: 1, maxLength: 5 },
					)
					.chain((pairs) =>
						fc.tuple(fc.constant(pairs), fc.nat({ max: pairs.length - 1 })),
					),
				([pairs, at]) => {
					expect(
						isBindings({
							kind: 'copied',
							sexp: pairs.map((pair, index) =>
								index === at ? [...pair, 'z'] : pair,
							),
							from: '$.0.1',
							flag: null,
						}),
					).toBe(false);
				},
			),
		);
	});

	it('one name replaced by a branch is malformed', () => {
		fc.assert(
			fc.property(
				fc
					.array(
						fc.tuple(
							fc.stringMatching(/^[a-z]{1,4}$/),
							fc.stringMatching(/^\d{1,3}$/),
						),
						{ minLength: 1, maxLength: 5 },
					)
					.chain((pairs) =>
						fc.tuple(fc.constant(pairs), fc.nat({ max: pairs.length - 1 })),
					),
				([pairs, at]) => {
					expect(
						isBindings({
							kind: 'copied',
							sexp: pairs.map((pair, index) =>
								index === at ? [[pair[0]], pair[1]] : pair,
							),
							from: '$.0.1',
							flag: null,
						}),
					).toBe(false);
				},
			),
		);
	});
});
