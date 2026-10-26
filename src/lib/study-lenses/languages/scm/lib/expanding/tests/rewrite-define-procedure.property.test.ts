import fc from 'fast-check';
import { describe, expect, it } from 'vitest';

import collectLeaves from '../collect-leaves.js';
import projectPieces from '../project-pieces.js';
import rewriteDefineProcedure from '../rewrite-define-procedure.js';
import type Piece from '../types/piece.js';

describe.skip('rewriteDefineProcedure — properties', () => {
	it("the result's second item is the procedure's name", () => {
		fc.assert(
			fc.property(
				fc.stringMatching(/^[a-zλ][a-z0-9?!-]{0,4}$/),
				fc.array(fc.stringMatching(/^[a-z]{1,3}$/), { maxLength: 4 }),
				(name, formals) => {
					expect(
						(
							projectPieces([
								rewriteDefineProcedure(
									{
										kind: 'copied',
										sexp: ['define', [name, ...formals], 'x'],
										from: '$.0',
										flag: null,
									},
									collectLeaves([]),
								) as Piece,
							]).tree[0] as readonly unknown[]
						)[1],
					).toBe(name);
				},
			),
		);
	});

	it('the lambda holds the formals, then every body form in order', () => {
		fc.assert(
			fc.property(
				fc.array(fc.stringMatching(/^[a-z]{1,3}$/), { maxLength: 4 }),
				fc.array(
					fc.oneof(
						fc.stringMatching(/^[a-z0-9]{1,3}$/),
						fc.constant(['g', 'a']),
					),
					{
						minLength: 1,
						maxLength: 4,
					},
				),
				(formals, body) => {
					expect(
						(
							projectPieces([
								rewriteDefineProcedure(
									{
										kind: 'copied',
										sexp: ['define', ['f', ...formals], ...body],
										from: '$.0',
										flag: null,
									},
									collectLeaves([]),
								) as Piece,
							]).tree[0] as readonly unknown[]
						)[2],
					).toStrictEqual(['lambda', formals, ...body]);
				},
			),
		);
	});
});

describe.skip('rewriteDefineProcedure — Scheme leaves pass through verbatim', () => {
	it('an init drawn from quoted data, escaped strings and odd leaves comes out as written', () => {
		fc.assert(
			fc.property(
				fc.oneof(
					fc.constantFrom(
						String.raw`"a\nb"`,
						'café',
						'toString',
						'#f',
						'λ',
						'1.5',
					),
					fc.constant(["'", 'datum']),
					fc.constant(["'", ['a', '.', 'b']]),
				),
				(init) => {
					expect(
						projectPieces([
							rewriteDefineProcedure(
								{
									kind: 'copied',
									sexp: ['define', ['f'], init],
									from: '$.0',
									flag: null,
								},
								collectLeaves([]),
							) as Piece,
						]).tree[0]?.[2]?.[2],
					).toStrictEqual(init);
				},
			),
		);
	});
});

describe.skip('rewriteDefineProcedure — dotted formals', () => {
	it('(define (f a … . rest) x) → lambda formals (a … . rest)', () => {
		fc.assert(
			fc.property(
				fc.array(fc.constantFrom('a', 'b', 'λ', 'café'), {
					minLength: 1,
					maxLength: 3,
				}),
				fc.constantFrom('rest', 'args', 'é'),
				(formals, rest) => {
					expect(
						(
							projectPieces([
								rewriteDefineProcedure(
									{
										kind: 'copied',
										sexp: ['define', ['f', ...formals, '.', rest], 'x'],
										from: '$.0',
										flag: null,
									},
									collectLeaves([]),
								) as Piece,
							]).tree[0] as readonly unknown[]
						)[2],
					).toStrictEqual(['lambda', [...formals, '.', rest], 'x']);
				},
			),
		);
	});
});
