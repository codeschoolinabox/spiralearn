import type DrawingProperties from '../types/drawing-properties.js';

import type FacedTree from './types/faced-tree.js';
import type TreeRoot from './types/tree-root.js';

/**
 * Decide how every node under the roots looks, in source order, ghosts spliced
 * in and blanked branches childless.
 */
export default function faceTree(
	_roots: ReadonlyArray<TreeRoot>,
	_properties: Pick<
		DrawingProperties,
		| 'mode'
		| 'annotations'
		| 'kinds'
		| 'expandAbbreviations'
		| 'hovered'
		| 'selected'
	>,
): FacedTree {
	throw new Error('not implemented — its slice writes the rules and the tests');
}
