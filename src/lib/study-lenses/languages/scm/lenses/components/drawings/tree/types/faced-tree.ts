import type TreeFace from './tree-face.js';

/**
 * The tree drawing's nodes in source order, each with its face and children.
 *
 * @remarks
 * Ghosts are spliced in at their position among the children; a blanked
 * branch has none. A real node's `id` is its path; a ghost's is built from its
 * parent's path and its index, in a form `faceTree`'s rules state, and never
 * collides with a path.
 */
type FacedTree = ReadonlyArray<{
	readonly id: string;
	readonly face: TreeFace;
	readonly children: FacedTree;
}>;

export default FacedTree;
