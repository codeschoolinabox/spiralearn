import fc from 'fast-check';
import { describe, expect, it } from 'vitest';

import skim from '../../skimming/skim.js';
import projectPieces from '../project-pieces.js';
import type Piece from '../types/piece.js';

describe.skip('projectPieces — properties', () => {
	it('copied forms at $.i: the tree deep-equals the skim tree', () => {
		fc.assert(
			fc.property(
				fc.letrec<{ form: string; leaf: string }>((tie) => ({
					form: fc.oneof(
						{ depthSize: 'small' },
						tie('leaf'),
						fc
							.array(tie('form'), { maxLength: 4 })
							.map((items) => `(${items.join(' ')})`),
					),
					leaf: fc.oneof(
						fc.constantFrom(
							'λ',
							'café',
							'toString',
							'#t',
							String.raw`"a\nb"`,
							"'x",
						),
						fc.stringMatching(/^[a-z][a-z0-9?!*-]{0,5}$/),
					),
				})).form,
				fc.integer({ min: 1, max: 3 }),
				(form, count) => {
					const skimmed = skim(
						Array.from({ length: count }, () => form).join(' '),
					);

					expect(
						projectPieces(
							skimmed.tree.map(
								(sexp, index): Piece => ({
									kind: 'copied',
									sexp,
									from: `$.${index}`,
									flag: null,
								}),
							),
						).tree,
					).toStrictEqual(skimmed.tree);
				},
			),
		);
	});

	it("copied forms at $.i: provenance keys are the skim's span keys, each from itself", () => {
		fc.assert(
			fc.property(
				fc.letrec<{ form: string; leaf: string }>((tie) => ({
					form: fc.oneof(
						{ depthSize: 'small' },
						tie('leaf'),
						fc
							.array(tie('form'), { maxLength: 4 })
							.map((items) => `(${items.join(' ')})`),
					),
					leaf: fc.oneof(
						fc.constantFrom('λ', 'café', 'toString', '#t', String.raw`"a\nb"`),
						fc.stringMatching(/^[a-z][a-z0-9?!*-]{0,5}$/),
					),
				})).form,
				(form) => {
					const skimmed = skim(`${form} ${form}`);

					expect({
						...projectPieces(
							skimmed.tree.map(
								(sexp, index): Piece => ({
									kind: 'copied',
									sexp,
									from: `$.${index}`,
									flag: null,
								}),
							),
						).provenance,
					}).toStrictEqual(
						Object.fromEntries(
							Object.keys(skimmed.spans).map((path) => [
								path,
								{ from: path, rule: null },
							]),
						),
					);
				},
			),
		);
	});

	it('copied forms with no flag give no flags', () => {
		fc.assert(
			fc.property(
				fc.array(fc.stringMatching(/^\(?[a-z ]{0,8}\)?$/), { maxLength: 4 }),
				(sources) => {
					const skimmed = skim(sources.join(' '));

					expect(
						projectPieces(
							skimmed.tree.map(
								(sexp, index): Piece => ({
									kind: 'copied',
									sexp,
									from: `$.${index}`,
									flag: null,
								}),
							),
						).flags,
					).toStrictEqual([]);
				},
			),
		);
	});

	it('no top-level branch of the tree is the input branch it came from', () => {
		fc.assert(
			fc.property(
				fc.array(fc.stringMatching(/^\([a-z ()]{0,8}\)$/), {
					minLength: 1,
					maxLength: 4,
				}),
				(sources) => {
					const skimmed = skim(sources.join(' '));
					const { tree } = projectPieces(
						skimmed.tree.map(
							(sexp, index): Piece => ({
								kind: 'copied',
								sexp,
								from: `$.${index}`,
								flag: null,
							}),
						),
					);

					expect(
						tree.filter(
							(node, index) =>
								typeof node !== 'string' && node === skimmed.tree[index],
						),
					).toStrictEqual([]);
				},
			),
		);
	});
});
