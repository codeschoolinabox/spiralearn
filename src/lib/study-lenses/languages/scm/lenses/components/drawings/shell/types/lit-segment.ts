import type SourceSegment from '../../../../../lib/shapes/types/source-segment.js';

/**
 * One segment of the source, lit for the source pane.
 *
 * @remarks
 * The shape helpers' segment, unchanged, with three facts the pane paints:
 * `lit` — the segment lies inside the span of the lens's lit node; `exact` —
 * its innermost owner is that node; `outside` — a focus is set and the segment
 * lies outside the focus's span. The rules are `lightSource`'s.
 */
type LitSegment = SourceSegment & {
	readonly lit: boolean;
	readonly exact: boolean;
	readonly outside: boolean;
};

export default LitSegment;
