import freezeInPlace from '../../../../../../lib/utils/freeze-in-place.js';
import type SourceSegment from '../../../../lib/shapes/types/source-segment.js';
import type { SexpPath, SpansByPath } from '../../../../lib/skimming/types.js';

import type HandedPaths from './types/handed-paths.js';
import type LitSegment from './types/lit-segment.js';

/**
 * Light each segment of the source for the lens's hovered or selected node,
 * and mark those outside its focus.
 *
 * @remarks
 * `segments` cut the elements source (`indexSource`, then `segmentSource`),
 * `spans` are the elements spans, and `handed` holds the lens's paths, in the
 * elements grammar already — nothing here crosses a shape.
 *
 * The **lit node** is `handed.hovered`, or `handed.selected` where nothing is
 * hovered. A path **names a node** when `spans` holds a span under it as its
 * own key — an inherited key such as `constructor` names none. A segment lies
 * **inside** a span when `span.start <= segment.start` and
 * `segment.end <= span.end` (containment, never a shared prefix of the path).
 *
 * The rules, for each segment:
 *
 * 1. `lit` — the lit node names a node, and the segment lies inside its span.
 * 2. `exact` — `lit`, and the segment's `path` is the lit node's path.
 * 3. `outside` — `handed.focus` names a node, and the segment does not lie
 *    inside its span.
 *
 * A lit node that names no node lights nothing — `lit` and `exact` are
 * `false` for every segment; a focus that names no node marks nothing —
 * `outside` is `false` for every segment. Each of the two is read alone.
 *
 * One lit segment per segment, in their order: the segment's own fields
 * unchanged, the three facts added. No segments, none lit.
 *
 * Pure; never throws. The array and each lit segment are fresh, frozen with
 * `freezeInPlace`; the segments handed in are neither changed nor frozen.
 */
export default function lightSource(
	segments: ReadonlyArray<SourceSegment>,
	spans: SpansByPath,
	handed: Pick<HandedPaths, 'hovered' | 'selected' | 'focus'>,
): ReadonlyArray<LitSegment> {
	const litPath = handed.hovered ?? handed.selected;
	const litSpan = spanNamedBy(spans, litPath);
	const focusSpan = spanNamedBy(spans, handed.focus);

	function lightOne(segment: SourceSegment): LitSegment {
		const lit = litSpan !== undefined && liesInside(segment, litSpan);
		return {
			...segment,
			lit,
			exact: lit && segment.path === litPath,
			outside: focusSpan !== undefined && !liesInside(segment, focusSpan),
		};
	}

	return freezeInPlace(segments.map(lightOne));
}

type Span = NonNullable<SpansByPath[string]>;

function spanNamedBy(
	spans: SpansByPath,
	path: SexpPath | null,
): Span | undefined {
	return path !== null && Object.hasOwn(spans, path) ? spans[path] : undefined;
}

function liesInside(segment: SourceSegment, span: Span): boolean {
	return span.start <= segment.start && segment.end <= span.end;
}
