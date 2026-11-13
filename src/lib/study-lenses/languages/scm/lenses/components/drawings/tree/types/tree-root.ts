import type { Sexp, SexpPath } from '../../../../../lib/skimming/types.js';

/**
 * One sexp the tree drawing roots its picture at, with its real path.
 *
 * @remarks
 * Paths stay real under a focus: the root of a focused picture keeps its real
 * path in the shape on screen, and only the depth wash rebases.
 */
type TreeRoot = {
	readonly sexp: Sexp;
	readonly path: SexpPath;
};

export default TreeRoot;
