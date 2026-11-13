import type FacedTree from './types/faced-tree.js';
import type Measure from './types/measure.js';
import type PlacedTree from './types/placed-tree.js';

/**
 * Place every faced node as a node-link tree, sizing each label with
 * `measure`.
 */
export default function layOutTree(
	_faced: FacedTree,
	_measure: Measure,
): PlacedTree {
	throw new Error('not implemented — its slice writes the rules and the tests');
}
