import fc from 'fast-check';
import { describe, expect, it } from 'vitest';

import collectLeaves from '../collect-leaves.js';
import projectPieces from '../project-pieces.js';
import rewriteLet from '../rewrite-let.js';
import type Piece from '../types/piece.js';

describe('rewriteLet — properties', () => {
	it('n bindings → a branch of n + 1 items', () => {
		fc.assert(
			fc.property(
				fc.uniqueArray(fc.stringMatching(/^[a-zλ][a-z0-9]{0,3}$/), {
					maxLength: 5,
				}),
				(names) => {
					expect(
						projectPieces([
							rewriteLet(
								{
									kind: 'copied',
									sexp: ['let', names.map((name) => [name, '1']), 'x'],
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

	it('n bindings → a lambda whose formals are the n names, in order', () => {
		fc.assert(
			fc.property(
				fc.uniqueArray(fc.stringMatching(/^[a-zλ][a-z0-9]{0,3}$/), {
					maxLength: 5,
				}),
				(names) => {
					expect(
						(
							projectPieces([
								rewriteLet(
									{
										kind: 'copied',
										sexp: ['let', names.map((name) => [name, '1']), 'x'],
										from: '$.0',
										flag: null,
									},
									collectLeaves([]),
								) as Piece,
							]).tree[0] as readonly (readonly unknown[])[]
						)[0]?.[1],
					).toStrictEqual(names);
				},
			),
		);
	});

	it('n bindings → the n inits, in order, after the lambda', () => {
		fc.assert(
			fc.property(
				fc.uniqueArray(fc.stringMatching(/^[a-zλ][a-z0-9]{0,3}$/), {
					maxLength: 5,
				}),
				(names) => {
					const inits = names.map((_name, index) => `v${index}`);

					expect(
						projectPieces([
							rewriteLet(
								{
									kind: 'copied',
									sexp: [
										'let',
										names.map((name, index) => [name, inits[index]]),
										'x',
									],
									from: '$.0',
									flag: null,
								},
								collectLeaves([]),
							) as Piece,
						]).tree[0]?.slice(1),
					).toStrictEqual(inits);
				},
			),
		);
	});
});

describe('rewriteLet — Scheme leaves pass through verbatim', () => {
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
							rewriteLet(
								{
									kind: 'copied',
									sexp: ['let', [['v', init]], 'v'],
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
