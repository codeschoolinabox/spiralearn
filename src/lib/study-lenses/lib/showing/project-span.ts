import type { Span, TextMap } from '../../contracts/map/types.js';

/** Projects a span of the canonical source onto the source as written, through the text map. */
export default function projectSpan(_map: TextMap, _span: Span): Span {
	throw new Error('projectSpan: not implemented');
}
