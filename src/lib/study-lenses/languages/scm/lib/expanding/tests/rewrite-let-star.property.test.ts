import fc from 'fast-check';
import { describe, expect, it } from 'vitest';

import collectLeaves from '../collect-leaves.js';
import projectPieces from '../project-pieces.js';
import rewriteLetStar from '../rewrite-let-star.js';
import type Piece from '../types/piece.js';

describe.skip('rewriteLetStar — properties', () => {
	it('n ≥ 1 bindings → a let binding exactly the first', () => {
		fc.assert(
			fc.property(
				fc.array(
					fc.tuple(
						fc.stringMatching(/^[a-zλ]{1,3}$/),
						fc.stringMatching(/^\d{1,2}$/),
					),
					{
						minLength: 1,
						maxLength: 5,
					},
				),
				(bindings) => {
					expect(
						(
							projectPieces([
								rewriteLetStar(
									{
										kind: 'copied',
										sexp: ['let*', bindings, 'x'],
										from: '$.0',
										flag: null,
									},
									collectLeaves([]),
								) as Piece,
							]).tree[0] as readonly unknown[]
						)[1],
					).toStrictEqual([bindings[0]]);
				},
			),
		);
	});

	it('n ≥ 1 bindings → an inner let* of the other n − 1', () => {
		fc.assert(
			fc.property(
				fc.array(
					fc.tuple(
						fc.stringMatching(/^[a-zλ]{1,3}$/),
						fc.stringMatching(/^\d{1,2}$/),
					),
					{
						minLength: 1,
						maxLength: 5,
					},
				),
				(bindings) => {
					expect(
						(
							projectPieces([
								rewriteLetStar(
									{
										kind: 'copied',
										sexp: ['let*', bindings, 'x'],
										from: '$.0',
										flag: null,
									},
									collectLeaves([]),
								) as Piece,
							]).tree[0] as readonly unknown[]
						)[2],
					).toStrictEqual(['let*', bindings.slice(1), 'x']);
				},
			),
		);
	});
});

describe.skip('rewriteLetStar — Scheme leaves pass through verbatim', () => {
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
							rewriteLetStar(
								{
									kind: 'copied',
									sexp: ['let*', [['v', init]], 'v'],
									from: '$.0',
									flag: null,
								},
								collectLeaves([]),
							) as Piece,
						]).tree[0]?.[1]?.[0]?.[1],
					).toStrictEqual(init);
				},
			),
		);
	});
});
