import fc from 'fast-check';
import { describe, expect, it } from 'vitest';

import walkSexps from '../../../../../lib/shapes/walk-sexps.js';
import type {
	Sexp,
	SexpPath,
	SexpSequence,
} from '../../../../../lib/skimming/types.js';
import namePathSteps from '../name-path-steps.js';

// An arbitrary tree, and one of its own paths drawn from the region's walk.
function treesWithPath(): fc.Arbitrary<{
	tree: SexpSequence;
	path: SexpPath;
}> {
	const { sequence } = fc.letrec<{
		sexp: Sexp;
		branch: Sexp[];
		sequence: Sexp[];
	}>((tie) => ({
		sexp: fc.oneof(
			{ depthSize: 'small' },
			fc.constantFrom('x', 'car', "'", '()'),
			tie('branch'),
		),
		branch: fc.array(tie('sexp'), { maxLength: 5 }),
		sequence: fc.array(tie('sexp'), { minLength: 1, maxLength: 4 }),
	}));
	return sequence.chain((tree) => {
		const paths: SexpPath[] = [];
		walkSexps(tree, (_sexp, path) => paths.push(path));
		return fc.constantFrom(...paths).map((path) => ({ tree, path }));
	});
}

describe.skip('namePathSteps', () => {
	it('a path that names a node has one step per index', () => {
		fc.assert(
			fc.property(treesWithPath(), ({ tree, path }) => {
				expect(namePathSteps(tree, path)).toHaveLength(
					path.split('.').length - 1,
				);
			}),
		);
	});

	it('the last step is the path itself', () => {
		fc.assert(
			fc.property(treesWithPath(), ({ tree, path }) => {
				expect(namePathSteps(tree, path).at(-1)?.path).toBe(path);
			}),
		);
	});

	it('each step is a prefix of the next', () => {
		fc.assert(
			fc.property(treesWithPath(), ({ tree, path }) => {
				const steps = namePathSteps(tree, path).map((step) => step.path);
				expect(
					steps
						.slice(1)
						.every((step, index) => step.startsWith(`${steps[index]}.`)),
				).toBe(true);
			}),
		);
	});

	it('a step is the head exactly when it is index 0 below the top level', () => {
		fc.assert(
			fc.property(treesWithPath(), ({ tree, path }) => {
				const wrong = namePathSteps(tree, path).filter(
					(step) =>
						step.isHead !==
						(step.path.split('.').length > 2 && step.path.endsWith('.0')),
				);
				expect(wrong).toEqual([]);
			}),
		);
	});
});
