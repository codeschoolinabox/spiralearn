import type Shape from '../../../../../lib/shapes/types/shape.js';
import type AnnotationChannel from '../../types/annotation-channel.js';

/**
 * What a lens declares it needs of a drawing, so the picker — never the lens —
 * leaves out the drawings it cannot use.
 *
 * @remarks
 * `shapes` the shapes the lens offers the learner; `sourceShown` whether the
 * lens chooses to show the source (false leaves out every drawing made on the
 * source; a tree with no source does too, which the shell knows from the
 * origin, not from this field); `shapeOnlySkeleton` whether the lens
 * needs a skeleton read from the tree alone, as a shape-matching lens does;
 * `channels` the annotation channels it uses.
 */
type LensNeeds = {
	readonly shapes: ReadonlyArray<Shape>;
	readonly sourceShown: boolean;
	readonly shapeOnlySkeleton: boolean;
	readonly channels: ReadonlyArray<AnnotationChannel>;
};

export default LensNeeds;
