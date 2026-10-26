import fc from 'fast-check';
import { describe, expect, it } from 'vitest';

import collectLeaves from '../collect-leaves.js';
import projectPieces from '../project-pieces.js';
import rewriteDo from '../rewrite-do.js';
import type Piece from '../types/piece.js';

describe('rewriteDo — properties', () => {
	it('n specs → the closing loop call passes the n inits in order', () => {
		fc.assert(
			fc.property(
				fc.array(
					fc.oneof(
						fc.tuple(
							fc.stringMatching(/^[a-kλé]{1,2}$/),
							fc.stringMatching(/^\d{1,2}$/),
						),
						fc.tuple(
							fc.stringMatching(/^[a-kλé]{1,2}$/),
							fc.stringMatching(/^\d{1,2}$/),
							fc.constant(['f', 'i']),
						),
					),
					{ maxLength: 4 },
				),
				(specs) => {
					expect(
						(
							(
								projectPieces([
									rewriteDo(
										{
											kind: 'copied',
											sexp: ['do', specs, ['t']],
											from: '$.0',
											flag: null,
										},
										collectLeaves([]),
									) as Piece,
								]).tree[0] as readonly unknown[]
							)[2] as readonly unknown[]
						).slice(1),
					).toStrictEqual(specs.map((spec) => spec[1]));
				},
			),
		);
	});

	it('inits that are escaped-string leaves or quote branches are placed whole, in order', () => {
		fc.assert(
			fc.property(
				fc.array(
					fc.oneof(
						fc.stringMatching(/^"(?:[a-z ]|\\"|\\\\)*"$/),
						fc.tuple(
							fc.constant("'"),
							fc.array(fc.stringMatching(/^[a-k]{1,2}$/), { maxLength: 3 }),
						),
					),
					{ maxLength: 4 },
				),
				(inits) => {
					expect(
						(
							(
								projectPieces([
									rewriteDo(
										{
											kind: 'copied',
											sexp: [
												'do',
												inits.map((init, index) => [`v${index}`, init]),
												['t'],
											],
											from: '$.0',
											flag: null,
										},
										collectLeaves([]),
									) as Piece,
								]).tree[0] as readonly unknown[]
							)[2] as readonly unknown[]
						).slice(1),
					).toStrictEqual(inits);
				},
			),
		);
	});

	it('the loop name is no leaf of the form and no avoided name', () => {
		fc.assert(
			fc.property(
				fc.uniqueArray(fc.stringMatching(/^(loop\d?|[a-c])$/), {
					maxLength: 4,
				}),
				fc.array(fc.stringMatching(/^loop\d?$/), { maxLength: 4 }),
				(variables, avoided) => {
					const name = (
						(
							projectPieces([
								rewriteDo(
									{
										kind: 'copied',
										sexp: [
											'do',
											variables.map((variable) => [variable, '0']),
											['t'],
										],
										from: '$.0',
										flag: null,
									},
									collectLeaves([
										{ kind: 'copied', sexp: avoided, from: '$.9', flag: null },
									]),
								) as Piece,
							]).tree[0] as readonly unknown[]
						)[2] as readonly unknown[]
					)[0];

					expect([...variables, ...avoided]).not.toContain(name);
				},
			),
		);
	});
});
