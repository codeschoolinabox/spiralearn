import type Shape from '../../../../lib/shapes/types/shape.js';
import type Drawing from '../types/drawing.js';

import type DrawingOffer from './types/drawing-offer.js';
import type LensNeeds from './types/lens-needs.js';

/**
 * Offer the drawings this lens can use on a tree with or without a source,
 * leaving out the rest, and disable each one that cannot draw `shape`.
 *
 * @remarks
 * A drawing is **left out** — no offer at all — when any of these holds:
 *
 * 1. it needs the source (`draws.needsSource`) and the lens does not show it
 *    (`needs.sourceShown` false) or the tree has none (`hasSource` false);
 * 2. the lens needs a skeleton read from the tree alone
 *    (`needs.shapeOnlySkeleton`) and the drawing's is not
 *    (`draws.skeletonIsShapeOnly` false);
 * 3. it draws none of a channel the lens uses: some member of `needs.channels`
 *    is missing from `draws.channels`;
 * 4. it draws none of the lens's shapes: no member of `needs.shapes` is in
 *    `draws.shapes`.
 *
 * Every other drawing is offered, **enabled** exactly when `draws.shapes`
 * holds `shape`. Disabled and left out are not one state: a disabled drawing
 * stays in the picker's row, so the shape toggle never seems to remove a
 * picture it did not remove.
 *
 * The offers keep the order of `drawings`. `shape` decides only `enabled`;
 * which drawings are offered never depends on it. `shape` need not be one of
 * `needs.shapes`.
 *
 * Pure. The array and each offer are fresh, frozen with `Object.freeze`; each
 * offer holds the caller's `Drawing` by reference, neither cloned nor frozen
 * here — an entry holds React components, which `cloneAndFreeze` cannot
 * clone, and is the caller's to freeze.
 */
export default function offerDrawings(
	_drawings: ReadonlyArray<Drawing>,
	_shape: Shape,
	_needs: LensNeeds,
	_hasSource: boolean,
): ReadonlyArray<DrawingOffer> {
	throw new Error('not implemented — its slice writes the rules and the tests');
}
