/**
 * Whether a drawing shows the lexemes or the shape alone.
 *
 * @remarks
 * `full` draws the lexemes. `skeleton` draws shape alone — every leaf an
 * identical mark — which is what lets one drawing serve both *see the tree* and
 * *match the shape* instead of needing two.
 *
 * OBLIGATION OF `'skeleton'`, discovered three times in one day: **a skeleton
 * must be derivable from the TREE ALONE.** A drawing in skeleton mode may not
 * read spans or source — not for text, and not for geometry or weight either.
 *
 * The reason is not tidiness. An exercise that hides one real tree among
 * synthetic ones gives away the answer if anything in the picture is derived
 * from the real source, because no synthetic tree can have it. Measured before
 * the rule was enforced: the same shape drawn from real spans gave
 * `22.22/37.04/22.22/3.70` where the synthetic one gave
 * `16.67/33.33/16.67/16.67` — the answer, readable off the gutters without
 * looking at the shape.
 *
 * ⚠ Named `DrawingMode`, not `ViewMode`: `lenses/writeme/types.ts` already
 * publishes a live `ViewMode`, and the lens region uses *view* for what a whole
 * lens renders.
 */
type DrawingMode = 'full' | 'skeleton';

export default DrawingMode;
