/**
 * WHICH SHAPE of the same source is on screen — the axis above drawings.
 *
 * @remarks
 * Upstream's word, deliberately. `../../README.md` publishes `skimming/` as *"a
 * projection of `read`, in two shapes: flat n-ary arrays, and cons cells"* — so
 * the projection is the member, and this is the shape.
 *
 * Getting the axis wrong is costly: box-and-pointer treated as one drawing
 * among twelve misses that cons is not a way of DRAWING — it is a second answer
 * to the same text. The reader folds one token stream into two shapes, and
 * every generic tree renderer can draw either.
 *
 * What that buys, and it is the point: `(1 2 3)` as a flat three-child node
 * beside the same source as a right-leaning chain of pairs, IN THE SAME DRAWING
 * STYLE. That comparison is the substance of SICP chapter 2 and no single
 * drawing can show it.
 */
type Shape = 'elements' | 'cons';

export default Shape;
