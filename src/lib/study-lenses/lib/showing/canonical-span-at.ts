import type { Span, TextMap } from '../../contracts/map/types.js';

/** Reads the text map from a written offset to the canonical span it stands for, or nothing outside the text. */
export default function canonicalSpanAt(
	_map: TextMap,
	_offset: number,
): Span | undefined {
	throw new Error('canonicalSpanAt: not implemented');
}
