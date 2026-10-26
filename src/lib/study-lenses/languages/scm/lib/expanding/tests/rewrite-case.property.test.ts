import fc from 'fast-check';
import { describe, expect, it } from 'vitest';

import collectLeaves from '../collect-leaves.js';
import projectPieces from '../project-pieces.js';
import rewriteCase from '../rewrite-case.js';
import type Piece from '../types/piece.js';

describe.skip('rewriteCase — properties', () => {
	it("a leaf key and n ≥ 2 data clauses → an if testing (memv key '(first data))", () => {
		fc.assert(
			fc.property(
				fc.stringMatching(/^[a-zλ]{1,3}$/),
				fc.array(
					fc.tuple(
						fc.array(fc.stringMatching(/^[a-z0-9]{1,2}$/), { maxLength: 3 }),
						fc.stringMatching(/^[a-z]{1,2}$/),
					),
					{ minLength: 2, maxLength: 4 },
				),
				(key, clauses) => {
					expect(
						(
							projectPieces([
								rewriteCase(
									{
										kind: 'copied',
										sexp: ['case', key, ...clauses],
										from: '$.0',
										flag: null,
									},
									collectLeaves([]),
								) as Piece,
							]).tree[0] as readonly unknown[]
						)[1],
					).toStrictEqual(['memv', key, ["'", clauses[0]?.[0]]]);
				},
			),
		);
	});

	it('a leaf key and n ≥ 2 data clauses → the alternative is a case of the other n − 1 on the same key', () => {
		fc.assert(
			fc.property(
				fc.stringMatching(/^[a-zλ]{1,3}$/),
				fc.array(
					fc.tuple(
						fc.array(fc.stringMatching(/^[a-z0-9]{1,2}$/), { maxLength: 3 }),
						fc.stringMatching(/^[a-z]{1,2}$/),
					),
					{ minLength: 2, maxLength: 4 },
				),
				(key, clauses) => {
					expect(
						(
							projectPieces([
								rewriteCase(
									{
										kind: 'copied',
										sexp: ['case', key, ...clauses],
										from: '$.0',
										flag: null,
									},
									collectLeaves([]),
								) as Piece,
							]).tree[0] as readonly unknown[]
						)[3],
					).toStrictEqual(['case', key, ...clauses.slice(1)]);
				},
			),
		);
	});
});
