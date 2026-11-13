import type DrawingMode from '../../../lib/shapes/types/drawing-mode.js';
import type Shape from '../../../lib/shapes/types/shape.js';

import type Origin from './types/origin.js';
import type SourceFacts from './types/source-facts.js';

/**
 * Give a drawing what one skim of a source, or a synthetic tree, decides in
 * the chosen shape and mode.
 */
export default function gatherSourceFacts(
	_origin: Origin,
	_shape: Shape,
	_mode: DrawingMode,
): SourceFacts {
	throw new Error('not implemented — its slice writes the rules and the tests');
}
