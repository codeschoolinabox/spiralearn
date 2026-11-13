import freezeInPlace from '../../../../lib/utils/freeze-in-place.js';
import type { SourceFailure } from '../lib/lexing/types.js';

import type SourceIndex from './types/source-index.js';
import type SourceSegment from './types/source-segment.js';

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
	source: string,
	index: SourceIndex,
	failures: readonly SourceFailure[],
): ReadonlyArray<SourceSegment> {
	if (source.length === 0) return [];

	const broken: boolean[] = Array.from({ length: source.length }, () => false);
	for (const failure of failures) {
		const start = Math.max(0, Math.min(source.length, failure.span.start));
		const end = Math.max(start, Math.min(source.length, failure.span.end));
		for (let at = start; at < end; at += 1) broken[at] = true;
	}

	const segments: SourceSegment[] = [];
	let start = 0;
	for (let at = 1; at <= source.length; at += 1) {
		const boundary =
			at === source.length ||
			index.owner[at] !== index.owner[start] ||
			index.residue[at] !== index.residue[start] ||
			broken[at] !== broken[start];
		if (!boundary) continue;
		segments.push({
			start,
			end: at,
			text: source.slice(start, at),
			path: index.owner[start] ?? null,
			residue: index.residue[start] ?? 'inert',
			broken: broken[start] === true,
		});
		start = at;
	}
	return freezeInPlace(segments);
}
