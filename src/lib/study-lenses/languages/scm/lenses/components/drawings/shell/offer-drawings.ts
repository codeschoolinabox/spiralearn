import type Shape from '../../../../lib/shapes/types/shape.js';
import type Drawing from '../types/drawing.js';

import type DrawingOffer from './types/drawing-offer.js';
import type LensNeeds from './types/lens-needs.js';

/**
 * Offer the drawings this lens can use on a tree with or without a source,
 * leaving out the rest, and disable each one that cannot draw `shape`.
 */
export default function offerDrawings(
	_drawings: ReadonlyArray<Drawing>,
	_shape: Shape,
	_needs: LensNeeds,
	_hasSource: boolean,
): ReadonlyArray<DrawingOffer> {
	throw new Error('not implemented — its slice writes the rules and the tests');
}
