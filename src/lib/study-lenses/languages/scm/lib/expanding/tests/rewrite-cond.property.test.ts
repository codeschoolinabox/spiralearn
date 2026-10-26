import fc from 'fast-check';
import { describe, expect, it } from 'vitest';

import collectLeaves from '../collect-leaves.js';
import projectPieces from '../project-pieces.js';
import rewriteCond from '../rewrite-cond.js';
import type Piece from '../types/piece.js';

describe.skip('rewriteCond — properties', () => {
	it('n ≥ 2 test-and-result clauses → an if whose last item is a cond of the other n − 1', () => {
		fc.assert(
			fc.property(
				fc.array(
					fc.tuple(
						fc.stringMatching(/^[a-zλ]{1,3}$/),
						fc.stringMatching(/^\d{1,2}$/),
					),
					{ minLength: 2, maxLength: 5 },
				),
				(clauses) => {
					expect(
						(
							projectPieces([
								rewriteCond(
									{
										kind: 'copied',
										sexp: ['cond', ...clauses],
										from: '$.0',
										flag: null,
									},
									collectLeaves([]),
								) as Piece,
							]).tree[0] as readonly unknown[]
						)[3],
					).toStrictEqual(['cond', ...clauses.slice(1)]);
				},
			),
		);
	});

	it('an => clause binds a temporary that is no leaf of the form and no avoided name', () => {
		fc.assert(
			fc.property(
				fc.stringMatching(/^(temp\d?|[a-z])$/),
				fc.array(fc.stringMatching(/^temp\d?$/), { maxLength: 4 }),
				(test, avoided) => {
					const temporary = ((
						(
							projectPieces([
								rewriteCond(
									{
										kind: 'copied',
										sexp: ['cond', [test, '=>', 'temp1']],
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

					expect([test, 'temp1', ...avoided]).not.toContain(temporary);
				},
			),
		);
	});
});
