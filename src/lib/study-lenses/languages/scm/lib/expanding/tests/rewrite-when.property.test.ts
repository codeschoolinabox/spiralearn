import fc from 'fast-check';
import { describe, expect, it } from 'vitest';

import collectLeaves from '../collect-leaves.js';
import projectPieces from '../project-pieces.js';
import rewriteWhen from '../rewrite-when.js';
import type Piece from '../types/piece.js';

describe.skip('rewriteWhen — properties', () => {
	it('a test and n ≥ 1 results → (if test (begin results …))', () => {
		fc.assert(
			fc.property(
				fc.oneof(fc.stringMatching(/^[a-zλ]{1,3}$/), fc.constant(['f', 'x'])),
				fc.array(
					fc.oneof(
						fc.stringMatching(/^[a-z0-9"]{1,3}$/),
						fc.constant(['g', 'y']),
					),
					{
						minLength: 1,
						maxLength: 5,
					},
				),
				(test, results) => {
					expect(
						projectPieces([
							rewriteWhen(
								{
									kind: 'copied',
									sexp: ['when', test, ...results],
									from: '$.0',
									flag: null,
								},
								collectLeaves([]),
							) as Piece,
						]).tree,
					).toStrictEqual([['if', test, ['begin', ...results]]]);
				},
			),
		);
	});
});
