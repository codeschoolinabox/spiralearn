import sexpAt from '../../../../lib/shapes/sexp-at.js';
import type { SexpPath, SexpSequence } from '../../../../lib/skimming/types.js';

import type TreeRoot from './types/tree-root.js';

/**
 * Root the tree drawing at the focused sexp alone, or at every top-level form
 * when there is no focus or it names no node.
 *
 * @remarks
 * - `focus` names a node (`sexpAt(tree, focus)` finds one) → one root: that
 *   sexp, with `focus` as its path, exactly as given.
 * - `focus` null, or naming no node as `sexpAt` judges (`'$'`, a stale path,
 *   a string with no step) → one root per top-level member, in order:
 *   `tree[i]` with the path `$.i`.
 * - An empty tree has no roots, whatever the focus.
 *
 * A non-canonical path `sexpAt` still resolves (`'$.0.'`) is kept as given:
 * paths are unbranded strings, the parent DOCS's stated limit. Paths stay
 * real: a focused root keeps its path in the shape on screen, and only the
 * depth wash rebases (`faceTree`'s). Saying that a focus missed is the
 * shell's, before the drawing renders.
 *
 * Pure. The array and each root are fresh, frozen with `Object.freeze`; each
 * root holds its sexp from `tree` by reference.
 */
export default function rootTree(
	tree: SexpSequence,
	focus: SexpPath | null,
): ReadonlyArray<TreeRoot> {
	if (focus !== null) {
		const focused = sexpAt(tree, focus);
		if (focused !== undefined) {
			return Object.freeze([Object.freeze({ sexp: focused, path: focus })]);
		}
	}
	return Object.freeze(
		tree.map((sexp, index) => Object.freeze({ sexp, path: `$.${index}` })),
	);
}
