import fc from 'fast-check';
import { describe, expect, it } from 'vitest';

import collectLeaves from '../collect-leaves.js';
import projectPieces from '../project-pieces.js';
import rewriteOr from '../rewrite-or.js';
import type Piece from '../types/piece.js';

describe.skip('rewriteOr — properties', () => {
	it('n ≥ 2 operands → the inner or holds the other n − 1, in order', () => {
		fc.assert(
			fc.property(
				fc.array(
					fc.oneof(fc.stringMatching(/^[a-wλ]{1,3}$/), fc.constant(['f', 'y'])),
					{
						minLength: 2,
						maxLength: 6,
					},
				),
				(operands) => {
					expect(
						(
							(
								projectPieces([
									rewriteOr(
										{
											kind: 'copied',
											sexp: ['or', ...operands],
											from: '$.0',
											flag: null,
										},
										collectLeaves([]),
									) as Piece,
								]).tree[0] as readonly unknown[]
							)[2] as readonly unknown[]
						)[3],
					).toStrictEqual(['or', ...operands.slice(1)]);
				},
			),
		);
	});

	it('the temporary is no leaf of the form and no avoided name', () => {
		fc.assert(
			fc.property(
				fc.array(fc.stringMatching(/^(x\d?|[a-c])$/), {
					minLength: 2,
					maxLength: 5,
				}),
				fc.array(fc.stringMatching(/^x\d?$/), { maxLength: 4 }),
				(operands, avoided) => {
					const temporary = ((
						(
							projectPieces([
								rewriteOr(
									{
										kind: 'copied',
										sexp: ['or', ...operands],
										from: '$.0',
										flag: null,
									},
									collectLeaves([
										{ kind: 'copied', sexp: avoided, from: '$.9', flag: null },
									]),
								) as Piece,
							]).tree[0] as readonly unknown[]
						)[1] as readonly (readonly string[])[]
					)[0] ?? [])[0];

					expect([...operands, ...avoided]).not.toContain(temporary);
				},
			),
		);
	});
});
