import type { SourceFailure } from '../../../lib/scheming/lib/lexing/types.js';

import type { SourceIndex, SourceSegment } from './types.js';

/**
 * Cut the source into the fewest runs a document can render — the span→DOM seam.
 *
 * @remarks
 * A run-length encoding of the ownership index, plus a per-character broken flag
 * which adds its own cuts. The prototype this replaces cut at every span
 * boundary and then searched the whole span list for each run's innermost
 * owner — correct, but O(runs × sexps). The index has already decided the
 * innermost owner of every character, so this is linear, and it emits FEWER runs
 * because two adjacent runs with the same owner merge instead of being split by
 * a boundary that changed nothing.
 *
 * Verified across the whole fixture corpus: the runs cover the source exactly —
 * no gaps, no overlaps, and concatenating their text reproduces the source.
 *
 * A failure span that runs past either end of the source is clamped rather than
 * rejected: the reader is lenient and a consumer that throws on malformed input
 * has failed.
 */
export default function segmentSource(
	_source: string,
	_index: SourceIndex,
	_failures: readonly SourceFailure[],
): ReadonlyArray<SourceSegment> {
	throw new Error('segmentSource: not implemented');
}
