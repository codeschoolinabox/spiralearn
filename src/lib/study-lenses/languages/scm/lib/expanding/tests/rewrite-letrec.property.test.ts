import fc from 'fast-check';
import { describe, expect, it } from 'vitest';

import collectLeaves from '../collect-leaves.js';
import projectPieces from '../project-pieces.js';
import rewriteLetrec from '../rewrite-letrec.js';
import type Piece from '../types/piece.js';

describe('rewriteLetrec — properties', () => {
	it('n ≥ 1 bindings → a let of n <undefined> bindings and exactly two forms', () => {
		fc.assert(
			fc.property(
				fc.uniqueArray(fc.stringMatching(/^[a-z]{1,3}$/), {
					minLength: 1,
					maxLength: 5,
				}),
				(names) => {
					expect(
						(
							projectPieces([
								rewriteLetrec(
									{
										kind: 'copied',
										sexp: ['letrec', names.map((name) => [name, '1']), 'x'],
										from: '$.0',
										flag: null,
									},
									collectLeaves([]),
								) as Piece,
							]).tree[0] as readonly unknown[]
						).slice(0, 2),
					).toStrictEqual(['let', names.map((name) => [name, '<undefined>'])]);
				},
			),
		);
	});

	it('n ≥ 1 bindings → a let of exactly four items', () => {
		fc.assert(
			fc.property(
				fc.uniqueArray(fc.stringMatching(/^[a-z]{1,3}$/), {
					minLength: 1,
					maxLength: 5,
				}),
				(names) => {
					expect(
						projectPieces([
							rewriteLetrec(
								{
									kind: 'copied',
									sexp: ['letrec', names.map((name) => [name, '1']), 'x'],
									from: '$.0',
									flag: null,
								},
								collectLeaves([]),
							) as Piece,
						]).tree[0],
					).toHaveLength(4);
				},
			),
		);
	});

	it('no temporary is a leaf of the form or an avoided name', () => {
		fc.assert(
			fc.property(
				fc.uniqueArray(fc.stringMatching(/^(temp\d?|[a-z])$/), {
					minLength: 1,
					maxLength: 4,
				}),
				fc.array(fc.stringMatching(/^temp\d?$/), { maxLength: 4 }),
				(names, avoided) => {
					const temporaries = (
						(
							(
								projectPieces([
									rewriteLetrec(
										{
											kind: 'copied',
											sexp: ['letrec', names.map((name) => [name, name]), 'x'],
											from: '$.0',
											flag: null,
										},
										collectLeaves([
											{
												kind: 'copied',
												sexp: avoided,
												from: '$.9',
												flag: null,
											},
										]),
									) as Piece,
								]).tree[0] as readonly unknown[]
							)[2] as readonly unknown[]
						)[1] as readonly (readonly string[])[]
					).map((binding) => binding[0]);

					expect(
						temporaries.filter(
							(name) =>
								names.includes(name ?? '') || avoided.includes(name ?? ''),
						),
					).toStrictEqual([]);
				},
			),
		);
	});
});

describe('rewriteLetrec — Scheme leaves pass through verbatim', () => {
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
							rewriteLetrec(
								{
									kind: 'copied',
									sexp: ['letrec', [['v', init]], 'v'],
									from: '$.0',
									flag: null,
								},
								collectLeaves([]),
							) as Piece,
						]).tree[0]?.[2]?.[1]?.[0]?.[1],
					).toStrictEqual(init);
				},
			),
		);
	});
});
