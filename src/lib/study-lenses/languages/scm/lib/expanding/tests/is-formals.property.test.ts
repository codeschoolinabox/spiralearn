import fc from 'fast-check';
import { describe, expect, it } from 'vitest';

import isFormals from '../is-formals.js';

describe.skip('isFormals — properties', () => {
	it('any branch of non-. leaves is well formed', () => {
		fc.assert(
			fc.property(
				fc.array(
					fc.oneof(
						fc.constantFrom('#f', 'λ', 'café', '"s"', 'toString', '1'),
						fc.stringMatching(/^[a-z][a-z0-9?!*-]{0,5}$/),
					),
					{ maxLength: 6 },
				),
				(names) => {
					expect(
						isFormals({
							kind: 'copied',
							sexp: names,
							from: '$.0.1',
							flag: null,
						}),
					).toBe(true);
				},
			),
		);
	});

	it('one . next-to-last after at least one leaf is well formed', () => {
		fc.assert(
			fc.property(
				fc.array(fc.stringMatching(/^[a-zλé][a-z0-9]{0,4}$/), {
					minLength: 1,
					maxLength: 5,
				}),
				fc.stringMatching(/^[a-zλé][a-z0-9]{0,4}$/),
				(names, rest) => {
					expect(
						isFormals({
							kind: 'copied',
							sexp: [...names, '.', rest],
							from: '$.0.1',
							flag: null,
						}),
					).toBe(true);
				},
			),
		);
	});

	it('a . at any index but next-to-last-after-a-leaf is malformed', () => {
		fc.assert(
			fc.property(
				fc
					.array(fc.stringMatching(/^[a-z][a-z0-9]{0,4}$/), { maxLength: 6 })
					.chain((names) =>
						fc.tuple(
							fc.constant(names),
							fc
								.nat({ max: names.length })
								.filter((at) => !(at === names.length - 1 && at >= 1)),
						),
					),
				([names, at]) => {
					expect(
						isFormals({
							kind: 'copied',
							sexp: [...names.slice(0, at), '.', ...names.slice(at)],
							from: '$.0.1',
							flag: null,
						}),
					).toBe(false);
				},
			),
		);
	});

	it('a branch item anywhere is malformed', () => {
		fc.assert(
			fc.property(
				fc
					.array(fc.stringMatching(/^[a-z][a-z0-9]{0,4}$/), { maxLength: 5 })
					.chain((names) =>
						fc.tuple(fc.constant(names), fc.nat({ max: names.length })),
					),
				([names, at]) => {
					expect(
						isFormals({
							kind: 'copied',
							sexp: [...names.slice(0, at), ['x'], ...names.slice(at)],
							from: '$.0.1',
							flag: null,
						}),
					).toBe(false);
				},
			),
		);
	});
});
