import type DisjointExtras from './disjoint-extras.js';
import type SourceControls from './source-controls.js';

/**
 * The evaluator's builder for its echoes and widened controls, installed on
 * the handle by the factory — never composed around a live handle.
 */
type BuildExtras<TExtras extends object> = (
	controls: SourceControls,
) => TExtras & DisjointExtras<TExtras>;

export default BuildExtras;
