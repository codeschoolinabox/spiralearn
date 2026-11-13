import type TreeFace from './tree-face.js';

/**
 * The tree drawing's layout: every node placed with its face and widths, every
 * edge between them, and the picture's size, in the SVG's own units.
 *
 * @remarks
 * Keyed by node id, since a ghost has no path. An edge into a ghost is drawn
 * dashed (`toGhost`); an edge between two kin of a pointed-at node is lit,
 * read from the faces at either end. `labelWidth` is the label as
 * measured; `pillWidth` the arity pill's; `width` the whole box.
 */
type PlacedTree = {
	readonly nodes: ReadonlyArray<{
		readonly id: string;
		readonly face: TreeFace;
		readonly x: number;
		readonly y: number;
		readonly width: number;
		readonly labelWidth: number;
		readonly pillWidth: number;
	}>;
	readonly edges: ReadonlyArray<{
		readonly from: string;
		readonly to: string;
		readonly toHead: boolean;
		readonly toGhost: boolean;
	}>;
	readonly width: number;
	readonly height: number;
};

export default PlacedTree;
