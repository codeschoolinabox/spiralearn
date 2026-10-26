import fc from 'fast-check';
import { describe, expect, it } from 'vitest';

import collectLeaves from '../collect-leaves.js';
import projectPieces from '../project-pieces.js';
import rewriteNamedLet from '../rewrite-named-let.js';
import type Piece from '../types/piece.js';

describe.skip('rewriteNamedLet — properties', () => {
	it('n bindings → a branch of n + 1 items', () => {
		fc.assert(
			fc.property(
				fc.stringMatching(/^[a-zλ][a-z0-9]{0,3}$/),
				fc.uniqueArray(fc.stringMatching(/^[a-z][a-z0-9]{0,3}$/), {
					maxLength: 5,
				}),
				(tag, names) => {
					expect(
						projectPieces([
							rewriteNamedLet(
								{
									kind: 'copied',
									sexp: ['let', tag, names.map((name) => [name, '0']), 'x'],
									from: '$.0',
									flag: null,
								},
								collectLeaves([]),
							) as Piece,
						]).tree[0],
					).toHaveLength(names.length + 1);
				},
			),
		);
	});

	it("the letrec's last item is the tag", () => {
		fc.assert(
			fc.property(
				fc.stringMatching(/^[a-zλ][a-z0-9]{0,3}$/),
				fc.uniqueArray(fc.stringMatching(/^[a-z][a-z0-9]{0,3}$/), {
					maxLength: 5,
				}),
				(tag, names) => {
					expect(
						(
							projectPieces([
								rewriteNamedLet(
									{
										kind: 'copied',
										sexp: ['let', tag, names.map((name) => [name, '0']), 'x'],
										from: '$.0',
										flag: null,
									},
									collectLeaves([]),
								) as Piece,
							]).tree[0] as readonly (readonly unknown[])[]
						)[0]?.[2],
					).toBe(tag);
				},
			),
		);
	});
});

describe.skip('rewriteNamedLet — Scheme leaves pass through verbatim', () => {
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
							rewriteNamedLet(
								{
									kind: 'copied',
									sexp: ['let', 'f', [['v', init]], 'v'],
									from: '$.0',
									flag: null,
								},
								collectLeaves([]),
							) as Piece,
						]).tree[0]?.[1],
					).toStrictEqual(init);
				},
			),
		);
	});
});
