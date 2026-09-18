import type {
	Sexp,
	SexpPath,
	SexpSequence,
} from '../../../lib/scheming/skimming/types.js';

/**
 * Read the sexp at a path, or nothing when the path misses.
 *
 * @remarks
 * A miss is `undefined`, never a throw: paths arrive from hover state, from
 * saved exercise progress and from a projection crossing, and any of those can
 * name a node that is no longer there. A consumer that must distinguish "no
 * sexp" from "the leaf `undefined`" cannot — a leaf is always a string.
 *
 * Stepping INTO a leaf misses. A leaf has no children, so `'$.0.0'` against a
 * tree whose first member is a string is a miss rather than a character.
 */
export default function sexpAt(
	tree: SexpSequence,
	path: SexpPath,
): Sexp | undefined {
	const steps = path.split('.').slice(1);
	if (steps.length === 0) return undefined;

	let current: Sexp | undefined = tree[Number(steps[0])];
	for (const step of steps.slice(1)) {
		if (current === undefined || typeof current === 'string') return undefined;
		current = current[Number(step)];
	}
	return current;
}
