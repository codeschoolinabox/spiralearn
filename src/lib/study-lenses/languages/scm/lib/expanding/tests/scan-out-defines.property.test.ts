import fc from 'fast-check';
import { describe, expect, it } from 'vitest';

import projectPieces from '../project-pieces.js';
import scanOutDefines from '../scan-out-defines.js';
import type Piece from '../types/piece.js';

describe.skip('scanOutDefines — properties', () => {
	it('k variable definitions and m expressions → one letrec* of k bindings and the m expressions', () => {
		fc.assert(
			fc.property(
				fc.array(
					fc.tuple(
						fc.stringMatching(/^[a-zλ]{1,3}$/),
						fc.stringMatching(/^\d{1,2}$/),
					),
					{
						minLength: 1,
						maxLength: 4,
					},
				),
				fc.array(fc.stringMatching(/^[a-z]{1,3}$/), {
					minLength: 1,
					maxLength: 3,
				}),
				(definitions, expressions) => {
					expect(
						projectPieces(
							scanOutDefines(
								[
									...definitions.map(
										([name, init], index): Piece => ({
											kind: 'copied',
											sexp: ['define', name, init],
											from: `$.0.${index + 2}`,
											flag: null,
										}),
									),
									...expressions.map(
										(sexp): Piece => ({
											kind: 'copied',
											sexp,
											from: '$.0.9',
											flag: null,
										}),
									),
								],
								'$.0',
							),
						).tree,
					).toStrictEqual([['letrec*', definitions, ...expressions]]);
				},
			),
		);
	});

	it('a body whose first form is an expression comes back as the same array', () => {
		fc.assert(
			fc.property(
				fc.array(
					fc.oneof(
						fc.stringMatching(/^[a-z]{1,3}$/),
						fc.constant(['define', 'x', '1']),
					),
					{ maxLength: 3 },
				),
				(rest) => {
					const body = [
						{ kind: 'copied' as const, sexp: 'e', from: '$.0.2', flag: null },
						...rest.map(
							(sexp): Piece => ({
								kind: 'copied',
								sexp,
								from: '$.0.3',
								flag: null,
							}),
						),
					];

					expect(scanOutDefines(body, '$.0')).toBe(body);
				},
			),
		);
	});
});
