import type Shape from '../../../../lib/shapes/types/shape.js';

import type AnnotationChannel from './annotation-channel.js';

/**
 * What a drawing declares it can do — six rules that were prose, as data.
 *
 * @remarks
 * The picker and the shell read this block; a lens never has to remember a
 * README, and never filters drawings itself. Every field is required.
 * `shapes` lists the shapes it can draw (`pairs` is `['cons']` alone);
 * `needsSource` is true for the drawings made on the source;
 * `skeletonIsShapeOnly` is false where skeleton mode still takes geometry from
 * spans (`icicle`); `blankWidthIsNeutral` is false where a blank's width
 * reveals its lexeme (`icicle`, `rainbow`, `stack-scrub`); `honoursFocus` is
 * `'emphasis'` for a drawing that cannot remove text without breaking its
 * per-character alignment; `channels` lists the annotation channels it draws.
 */
type DrawingCapabilities = {
	readonly shapes: ReadonlyArray<Shape>;
	readonly needsSource: boolean;
	readonly skeletonIsShapeOnly: boolean;
	readonly blankWidthIsNeutral: boolean;
	readonly honoursFocus: 'root' | 'emphasis';
	readonly channels: ReadonlyArray<AnnotationChannel>;
};

export default DrawingCapabilities;
