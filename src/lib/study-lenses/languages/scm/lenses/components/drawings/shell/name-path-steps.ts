import freezeInPlace from '../../../../../../lib/utils/freeze-in-place.js';
import isMintedPath from '../../../../lib/shapes/is-minted-path.js';
import sexpAt from '../../../../lib/shapes/sexp-at.js';
import type { SexpPath, SexpSequence } from '../../../../lib/skimming/types.js';

import type PathStep from './types/path-step.js';

/**
 * Name each step of `path` through `tree`, outermost first; an absent or empty
 * path has none.
 *
 * @remarks
 * `tree` is the elements tree and `path` an elements path — the lens's focus.
 * One step per index after `$`, each the prefix of `path` that ends there:
 * `$.0.2.1` has the steps `$.0`, `$.0.2` and `$.0.2.1`.
 *
 * Each step's label, by where it stands:
 *
 * - a top-level member, index `n`: `form n+1` when it is a branch, `leaf n+1`
 *   when it is a leaf — counted from 1, as a person counts what they wrote;
 *   `isHead` false;
 * - index `0` inside a branch: `head`, `isHead` true — element 0 of a form is
 *   its operator, and in Scheme position is meaning;
 * - any other index `k` inside a branch: `element k`, `isHead` false — so the
 *   first operand is `element 1`. This departs from the prototype bench, which
 *   counted the head as the first element (`2nd element` for `$.0.1`); the
 *   human chose head, then operands from 1 (2026-11-13).
 *
 * None: `path` null, `'$'`, a path not of the form `walkSexps` mints — `$`,
 * then one or more steps, each `.` and an index with no leading zero (`$.00`,
 * `$.0.` and `x.0` have none, though `sexpAt` reads them) — or a path that
 * names no node in `tree` (`sexpAt` misses) — the shell has announced a focus
 * that names nothing, and a trail to nowhere would contradict it. The root crumb
 * ("whole source") is the trail's own, not a step.
 *
 * Pure. The array and each step are fresh, frozen with `freezeInPlace`.
 */
export default function namePathSteps(
	tree: SexpSequence,
	path: SexpPath | null,
): ReadonlyArray<PathStep> {
	if (path === null || !isMintedPath(path)) return freezeInPlace([]);
	if (sexpAt(tree, path) === undefined) return freezeInPlace([]);

	const indices = path.split('.').slice(1);
	const steps = indices.map((index, depth) => ({
		path: `$.${indices.slice(0, depth + 1).join('.')}`,
		...labelStep(Number(index), depth, tree),
	}));
	return freezeInPlace(steps);
}

function labelStep(
	index: number,
	depth: number,
	tree: SexpSequence,
): { label: string; isHead: boolean } {
	if (depth > 0) {
		return index === 0
			? { label: 'head', isHead: true }
			: { label: `element ${index}`, isHead: false };
	}
	const kind = typeof tree[index] === 'string' ? 'leaf' : 'form';
	return { label: `${kind} ${index + 1}`, isHead: false };
}
