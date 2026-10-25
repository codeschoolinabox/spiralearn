import fc from 'fast-check';
import { describe, expect, it } from 'vitest';

import itemsOf from '../items-of.js';
import type CopiedPiece from '../types/copied-piece.js';

describe.skip('itemsOf — properties', () => {
	it('a copied branch gives one item per element', () => {
		fc.assert(
			fc.property(
				fc.array(
					fc.oneof(
						fc.constantFrom(
							'#f',
							'.',
							',@',
							String.raw`"a\nb"`,
							'λ',
							'café',
							'toString',
						),
						fc.stringMatching(/^[a-z][a-z0-9?!*-]{0,5}$/),
						fc.array(fc.stringMatching(/^[a-z]{1,3}$/), { maxLength: 3 }),
					),
					{ maxLength: 6 },
				),
				fc.stringMatching(/^\$(\.(0|[1-9]\d?)){0,3}$/),
				(sexp, from) => {
					expect(
						itemsOf({ kind: 'copied', sexp, from, flag: null }),
					).toHaveLength(sexp.length);
				},
			),
		);
	});

	it('the item at index i holds the element at index i by reference', () => {
		fc.assert(
			fc.property(
				fc
					.array(
						fc.oneof(
							fc.constantFrom('#f', '.', String.raw`"a\nb"`, 'λ'),
							fc.array(fc.stringMatching(/^[a-z]{1,3}$/), { maxLength: 3 }),
						),
						{ minLength: 1, maxLength: 6 },
					)
					.chain((sexp) =>
						fc.tuple(fc.constant(sexp), fc.nat({ max: sexp.length - 1 })),
					),
				([sexp, index]) => {
					expect(
						(
							itemsOf({
								kind: 'copied',
								sexp,
								from: '$.0',
								flag: null,
							}) as readonly CopiedPiece[]
						)[index]?.sexp,
					).toBe(sexp[index]);
				},
			),
		);
	});

	it("the item at index i comes from the parent's path followed by .i", () => {
		fc.assert(
			fc.property(
				fc
					.array(fc.stringMatching(/^[a-zλé]{1,4}$/), {
						minLength: 1,
						maxLength: 6,
					})
					.chain((sexp) =>
						fc.tuple(fc.constant(sexp), fc.nat({ max: sexp.length - 1 })),
					),
				fc.stringMatching(/^\$(\.(0|[1-9]\d?)){0,3}$/),
				([sexp, index], from) => {
					expect(
						(
							itemsOf({
								kind: 'copied',
								sexp,
								from,
								flag: 'unknown-keyword',
							}) as readonly CopiedPiece[]
						)[index]?.from,
					).toBe(`${from}.${index}`);
				},
			),
		);
	});
});
