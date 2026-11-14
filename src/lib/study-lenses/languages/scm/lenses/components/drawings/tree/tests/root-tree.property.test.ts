import fc from 'fast-check';
import { describe, expect, it } from 'vitest';

import sexpAt from '../../../../../lib/shapes/sexp-at.js';
import walkSexps from '../../../../../lib/shapes/walk-sexps.js';
import type {
	Sexp,
	SexpPath,
	SexpSequence,
} from '../../../../../lib/skimming/types.js';
import rootTree from '../root-tree.js';

function trees(): fc.Arbitrary<Sexp[]> {
	const { sequence } = fc.letrec<{
		sexp: Sexp;
		branch: Sexp[];
		sequence: Sexp[];
	}>((tie) => ({
		sexp: fc.oneof(
			{ depthSize: 'small' },
			fc.constantFrom('x', 'car', '()', "'"),
			tie('branch'),
		),
		branch: fc.array(tie('sexp'), { maxLength: 4 }),
		sequence: fc.array(tie('sexp'), { maxLength: 4 }),
	}));
	return sequence;
}

function pathsOf(tree: SexpSequence): SexpPath[] {
	const paths: SexpPath[] = [];
	walkSexps(tree, (_sexp, path) => paths.push(path));
	return paths;
}

describe.skip('rootTree', () => {
	it('with no focus, the roots are the top-level members, each at its own path', () => {
		fc.assert(
			fc.property(trees(), (tree) => {
				expect(rootTree(tree, null)).toEqual(
					tree.map((sexp, index) => ({ sexp, path: `$.${index}` })),
				);
			}),
		);
	});

	it('a focus on any node of the tree roots at that node alone', () => {
		fc.assert(
			fc.property(
				trees()
					.filter((tree) => tree.length > 0)
					.chain((tree) =>
						fc.constantFrom(...pathsOf(tree)).map((path) => ({ tree, path })),
					),
				({ tree, path }) => {
					expect(rootTree(tree, path)).toEqual([
						{ sexp: sexpAt(tree, path), path },
					]);
				},
			),
		);
	});

	it('a focus that names no node gives the same roots as no focus', () => {
		fc.assert(
			fc.property(trees(), fc.string(), (tree, path) => {
				fc.pre(sexpAt(tree, path) === undefined);
				expect(rootTree(tree, path)).toEqual(rootTree(tree, null));
			}),
		);
	});
});
