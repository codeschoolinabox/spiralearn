import fc from 'fast-check';
import { describe, expect, it } from 'vitest';

import collectLeaves from '../collect-leaves.js';
import projectPieces from '../project-pieces.js';
import rewriteLetrecStar from '../rewrite-letrec-star.js';
import type Piece from '../types/piece.js';

describe('rewriteLetrecStar — properties', () => {
	it('n bindings → a let of n + 3 items', () => {
		fc.assert(
			fc.property(
				fc.uniqueArray(fc.stringMatching(/^[a-zλ]{1,3}$/), { maxLength: 5 }),
				(names) => {
					expect(
						projectPieces([
							rewriteLetrecStar(
								{
									kind: 'copied',
									sexp: ['letrec*', names.map((name) => [name, '1']), 'x'],
									from: '$.0',
									flag: null,
								},
								collectLeaves([]),
							) as Piece,
						]).tree[0],
					).toHaveLength(names.length + 3);
				},
			),
		);
	});

	it('the binding list declares each name <undefined>, in order', () => {
		fc.assert(
			fc.property(
				fc.uniqueArray(fc.stringMatching(/^[a-zλ]{1,3}$/), { maxLength: 5 }),
				(names) => {
					expect(
						(
							projectPieces([
								rewriteLetrecStar(
									{
										kind: 'copied',
										sexp: ['letrec*', names.map((name) => [name, '1']), 'x'],
										from: '$.0',
										flag: null,
									},
									collectLeaves([]),
								) as Piece,
							]).tree[0] as readonly unknown[]
						)[1],
					).toStrictEqual(names.map((name) => [name, '<undefined>']));
				},
			),
		);
	});

	it('the set! forms assign each name its init, in order', () => {
		fc.assert(
			fc.property(
				fc.uniqueArray(fc.stringMatching(/^[a-zλ]{1,3}$/), {
					minLength: 1,
					maxLength: 5,
				}),
				(names) => {
					expect(
						(
							projectPieces([
								rewriteLetrecStar(
									{
										kind: 'copied',
										sexp: [
											'letrec*',
											names.map((name) => [name, ['f', name]]),
											'x',
										],
										from: '$.0',
										flag: null,
									},
									collectLeaves([]),
								) as Piece,
							]).tree[0] as readonly unknown[]
						).slice(2, -1),
					).toStrictEqual(names.map((name) => ['set!', name, ['f', name]]));
				},
			),
		);
	});
});

describe('rewriteLetrecStar — Scheme leaves pass through verbatim', () => {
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
							rewriteLetrecStar(
								{
									kind: 'copied',
									sexp: ['letrec*', [['v', init]], 'v'],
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
