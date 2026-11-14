import type { SexpPath, SexpSequence, SpansByPath } from '../skimming/types.js';

import sexpAt from './sexp-at.js';

/**
 * Cross a path from one shape's grammar into the other's, where a source
 * exists to anchor it — the path, or nothing.
 *
 * @remarks
 * The bare projection of `crossPath` (`./cross-path.ts`), whose rules are the
 * whole of its behaviour: a crossed path is returned, and a decline of any
 * reason is `null`. It keeps no rule of its own.
 *
 * **IT DECLINES RATHER THAN GUESSES.** A mistranslated mark puts a learner's
 * target on the wrong cell *silently*, which is worse than an absent one — so a
 * path with no counterpart comes back as nothing, and a decline is a result
 * rather than a fault. (Not "refusal": upstream states that failure and refusal
 * are one concept, and the lens region uses the word for its applicability gate.)
 * A consumer that must say WHY calls `crossPath`.
 *
 * Two kinds of answer changed when it became the projection (it matched span
 * and kind — leaf or branch — with the longest path winning, and checked no
 * round trip): a structural pair that shares its span with the written list it
 * ends in — the cons `$.0.1` of `(a (b c))` — crossed to that list, and now
 * comes back as nothing; and the empty list, which the old kind test matched
 * as a branch to the structural pair holding it or declined where none was —
 * `()` alone, `(1 . ())`'s tail, every cons `'()'` car going back — now
 * crosses between the `[]` branch and the `'()'` leaf, its own node class.
 *
 * MEASURED ON THAT OLD RULE, in the bench's gate: **111 of 113 paths translate
 * (98.2%), 2 are declined, 0 are wrong**, the declines the dot alone — the gate
 * started from element paths only; by hand over 23 sources, element→cons
 * **148/157 (94.3%)**, cons→element **166/254 (65.4%)**. Its "0 wrong" did not
 * hold from the cons side: over `samples.ts`, 16 cons paths crossed to an
 * element node whose own crossing came back elsewhere — measured 2026-11-13 by
 * crossing every cons path of every sample with the old rule, crossing the
 * answer back with it, and counting the paths that did not return. Those are
 * the structural pairs the projection now leaves unlinked.
 *
 * The two directions are not symmetric: a cons structural pair stands for a
 * sublist nobody wrote and no element node stands for — the cdr cell of
 * `(1 2 3)` stands for `(2 3)`. That is not a defect to fix. It is the honest
 * statement that **the element grammar has fewer nodes than the cons
 * grammar**, which is the same fact the whole projection exists to show, and
 * such a cell is left unlinked rather than attached to a neighbour.
 *
 * ⚠ An exercise that can target a dot should say so when the projection changes,
 * rather than letting the target vanish.
 *
 * @remarks No property tests: other: a bare projection — its properties are
 * `crossPath`'s, tested there.
 */
export default function translatePath(
	path: SexpPath,
	from: { readonly tree: SexpSequence; readonly spans: SpansByPath },
	to: { readonly tree: SexpSequence; readonly spans: SpansByPath },
): SexpPath | null {
	const span = from.spans[path];
	if (!span) return null;

	const source = sexpAt(from.tree, path);
	if (source === undefined) return null;
	const wantBranch = typeof source !== 'string';

	let best: SexpPath | null = null;
	for (const [candidate, candidateSpan] of Object.entries(to.spans)) {
		if (!candidateSpan) continue;
		if (candidateSpan.start !== span.start) continue;
		if (candidateSpan.end !== span.end) continue;
		const target = sexpAt(to.tree, candidate);
		if (target === undefined) continue;
		if ((typeof target !== 'string') !== wantBranch) continue;
		// Two nodes can share one span: a structural tail and the written pair it
		// stands for. The LONGEST path wins — it is always the written node, since
		// a structural cell is an ancestor of what it stands for.
		if (best === null || candidate.length > best.length) best = candidate;
	}
	return best;
}
