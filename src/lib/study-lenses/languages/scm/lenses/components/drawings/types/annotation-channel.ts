/**
 * One kind of annotation a drawing can draw: a blank, a mark, or a ghost.
 *
 * @remarks
 * A **channel** in this module's annotation sense. A drawing declares the ones
 * it draws in `DrawingCapabilities.channels`, and a lens declares the ones it
 * uses in its needs, so the picker offers only drawings that can show them.
 */
type AnnotationChannel = 'blank' | 'mark' | 'ghost';

export default AnnotationChannel;
