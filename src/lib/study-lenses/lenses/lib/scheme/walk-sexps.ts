import type {
	Sexp,
	SexpPath,
	SexpSequence,
} from '../../../lib/scheming/skimming/types.js';

/**
 * Visit every sexp in a tree, handing each its path and its depth.
 *
 * @remarks
 * The paths it mints match the reader's span keys exactly — `'$.0.1.2'`, the
 * sequence index followed by one index per step — which is what makes a walk and
 * a span lookup agree without either knowing about the other.
 *
 * Deepest-last within a branch: a parent is visited before its children, so a
 * consumer filling a per-character array in visit order ends up with the
 * innermost owner in each slot. That ordering is load-bearing, not incidental.
 *
 * The outer sequence is NOT a form. Its members are `$.0`, `$.1`, … and there is
 * no sexp at `$`.
 */
export default function walkSexps(
	tree: SexpSequence,
	visit: (sexp: Sexp, path: SexpPath, depth: number) => void,
): void {
	function step(sexp: Sexp, path: SexpPath, depth: number): void {
		visit(sexp, path, depth);
		if (typeof sexp === 'string') return;
		for (const [index, child] of sexp.entries()) {
			step(child, `${path}.${index}`, depth + 1);
		}
	}
	for (const [index, sexp] of tree.entries()) step(sexp, `$.${index}`, 0);
}
