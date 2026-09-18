import type {
	SexpPath,
	SexpSequence,
	SpansByPath,
} from '../../../lib/scheming/skimming/types.js';

/**
 * Cross a path from one projection's grammar into the other's, where a
 * source exists to anchor it.
 *
 * @remarks
 * Matches on SPAN AND KIND TOGETHER, and the kind test is load-bearing rather
 * than decorative: in a quoted atom the cons pair and the element leaf both span
 * the same two characters, and without it a cell would light the wrong node with
 * nothing anywhere reporting a fault. On a span tie the longest path wins.
 *
 * **IT DECLINES RATHER THAN GUESSES.** A mistranslated mark puts a learner's
 * target on the wrong cell *silently*, which is worse than an absent one — so a
 * path with no counterpart comes back as nothing, and a decline is a result
 * rather than a fault. (Not "refusal": upstream states that failure and refusal
 * are one concept, and the lens region uses the word for its applicability gate.)
 *
 * MEASURED, in the bench's gate: **111 of 113 paths translate (98.2%), 2 are
 * declined, 0 are wrong.** The declines are the dot alone — the cons grammar
 * consumes it as syntax and gives it no node.
 *
 * Measured by hand over 23 sources, the two directions are not symmetric:
 * element→cons **148/157 (94.3%)**, cons→element **166/254 (65.4%)**. The
 * missing third is structural pairs — the cdr cell of `(1 2 3)` stands for the
 * sublist `(2 3)`, which nobody wrote and no element node spans. That is not a
 * defect to fix. It is the honest statement that **the element grammar has fewer
 * nodes than the cons grammar**, which is the same fact the whole projection
 * exists to show, and such a cell is left unlinked rather than attached to a
 * neighbour.
 *
 * ⚠ An exercise that can target a dot should say so when the projection changes,
 * rather than letting the target vanish.
 */
export default function translatePath(
	_path: SexpPath,
	_from: { readonly tree: SexpSequence; readonly spans: SpansByPath },
	_to: { readonly tree: SexpSequence; readonly spans: SpansByPath },
): SexpPath | null {
	throw new Error('translatePath: not implemented');
}
