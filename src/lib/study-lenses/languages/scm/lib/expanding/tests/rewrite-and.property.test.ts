import fc from 'fast-check';
import { describe, expect, it } from 'vitest';

import collectLeaves from '../collect-leaves.js';
import projectPieces from '../project-pieces.js';
import rewriteAnd from '../rewrite-and.js';
import type Piece from '../types/piece.js';

describe.skip('rewriteAnd — properties', () => {
	it('n ≥ 2 operands → (if first (and rest …) #f)', () => {
		fc.assert(
			fc.property(
				fc.array(
					fc.oneof(
						fc.stringMatching(/^[a-zλé]{1,3}$/),
						fc.constantFrom(String.raw`"a\nb"`, '#f', 'toString'),
						fc.constant(["'", 'q']),
						fc.constant(['f', 'x']),
					),
					{
						minLength: 2,
						maxLength: 6,
					},
				),
				(operands) => {
					expect(
						projectPieces([
							rewriteAnd(
								{
									kind: 'copied',
									sexp: ['and', ...operands],
									from: '$.0',
									flag: null,
								},
								collectLeaves([]),
							) as Piece,
						]).tree,
					).toStrictEqual([
						['if', operands[0], ['and', ...operands.slice(1)], '#f'],
					]);
				},
			),
		);
	});
});
