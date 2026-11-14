import type SourceSegment from '../../../../lib/shapes/types/source-segment.js';
import type { SpansByPath } from '../../../../lib/skimming/types.js';

import type HandedPaths from './types/handed-paths.js';
import type LitSegment from './types/lit-segment.js';

/**
 * Light each segment of the source for the lens's hovered or selected node,
 * and mark those outside its focus.
 */
export default function lightSource(
	_segments: ReadonlyArray<SourceSegment>,
	_spans: SpansByPath,
	_handed: Pick<HandedPaths, 'hovered' | 'selected' | 'focus'>,
): ReadonlyArray<LitSegment> {
	throw new Error('not implemented — its slice writes the rules and the tests');
}
