import fc from 'fast-check';
import { describe, expect, it } from 'vitest';

import type { Sexp } from '../../skimming/types.js';
import collectLeaves from '../collect-leaves.js';
import mintBranch from '../mint-branch.js';
import projectPieces from '../project-pieces.js';
import type Piece from '../types/piece.js';
import type WalkContext from '../types/walk-context.js';
import walkKernel from '../walk-kernel.js';

const CONTEXT: WalkContext = { avoid: collectLeaves([]), forms: {} };

/** Leaves drawn explicitly: names, a string with escapes, `#t`, non-ASCII. */
function leafArbitrary(): fc.Arbitrary<string> {
	return fc.constantFrom(
		'a',
		'x',
		'f',
		'λ',
		'café',
		'#t',
		String.raw`"a\nb"`,
		'toString',
	);
}

/** Any expression: a leaf, or an application of one to three expressions. */
function expressionArbitrary(): fc.Arbitrary<Sexp> {
	return fc.letrec<{ node: Sexp }>((tie) => ({
		node: fc.oneof(
			{ depthSize: 'small' },
			leafArbitrary(),
			fc.array(tie('node'), { minLength: 1, maxLength: 3 }),
		),
	})).node;
}

/** A well-formed kernel form of every head but quote. */
function kernelFormArbitrary(): fc.Arbitrary<Sexp> {
	const expression = expressionArbitrary();

	return fc.oneof(
		fc
			.tuple(
				fc.array(fc.constantFrom('x', 'y', 'λ'), { maxLength: 3 }),
				fc.array(expression, { minLength: 1, maxLength: 3 }),
			)
			.map(([formals, body]): Sexp => ['lambda', formals, ...body]),
		fc
			.array(expression, { minLength: 2, maxLength: 3 })
			.map((items): Sexp => ['if', ...items]),
		expression.map((value): Sexp => ['define', 'x', value]),
		expression.map((value): Sexp => ['set!', 'x', value]),
		fc
			.array(expression, { minLength: 1, maxLength: 3 })
			.map((items): Sexp => ['begin', ...items]),
		fc
			.tuple(fc.constantFrom('quote', "'"), expression)
			.map(([head, datum]): Sexp => [head, datum]),
	);
}

describe.skip('walkKernel — properties', () => {
	it('a well-formed kernel form whose parts come back unchanged is the given piece', () => {
		fc.assert(
			fc.property(kernelFormArbitrary(), (sexp) => {
				const form: Piece = { kind: 'copied', sexp, from: '$.0', flag: null };

				expect(
					walkKernel(
						form,
						CONTEXT,
						(piece) => piece,
						(body) => body,
					),
				).toBe(form);
			}),
		);
	});

	it('every expression of an if or begin form is handed to expandCode, in place', () => {
		fc.assert(
			fc.property(
				fc.constantFrom('if', 'begin'),
				fc.array(expressionArbitrary(), { minLength: 2, maxLength: 3 }),
				(head, items) => {
					expect(
						projectPieces([
							walkKernel(
								{
									kind: 'copied',
									sexp: [head, ...items],
									from: '$.0',
									flag: null,
								},
								CONTEXT,
								(piece) =>
									mintBranch(
										[
											{
												kind: 'minted',
												text: 'CODE',
												origin: { from: '$.9', rule: 'let' },
											},
											piece,
										],
										{ from: '$.9', rule: 'let' },
									),
								(body) => body,
							),
						]).tree,
					).toStrictEqual([[head, ...items.map((item) => ['CODE', item])]]);
				},
			),
		);
	});
});
