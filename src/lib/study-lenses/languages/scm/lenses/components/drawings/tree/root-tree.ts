import type { SexpPath, SexpSequence } from '../../../../lib/skimming/types.js';

import type TreeRoot from './types/tree-root.js';

/**
 * Root the tree drawing at the focused sexp alone, or at every top-level form
 * when there is no focus or it names no node.
 */
export default function rootTree(
	_tree: SexpSequence,
	_focus: SexpPath | null,
): ReadonlyArray<TreeRoot> {
	throw new Error('not implemented — its slice writes the rules and the tests');
}
