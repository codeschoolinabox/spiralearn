import freezeInPlace from '@utils/freeze-in-place.js';

import type {
	ConsSequence,
	ConsSexp,
	Sexp,
	SexpSequence,
} from '../../../lib/scheming/skimming/types.js';

/**
 * Derive cons cells from an element tree that has no source behind it.
 *
 * @remarks
 * A synthetic tree — a tree the exercise generated, a learner's half-built
 * construction — was never typed, so the reader has nothing to fold. The
 * right-nested derivation is EXACT for such a tree, because an element array
 * cannot express an improper tail: every list it can describe is proper.
 *
 * It is also what a drawing in skeleton mode must use even where a source does
 * exist. A skeleton derived from the real cons shape would carry spans that
 * the distractors beside it cannot have, and anything derived from the real
 * source is a tell.
 */
export default function consFromTree(tree: SexpSequence): ConsSequence {
	return freezeInPlace(tree.map((sexp) => cell(sexp)));
}

/** One sexp as a right-nested chain of pairs ending in the empty list. */
function cell(sexp: Sexp): ConsSexp {
	if (typeof sexp === 'string') return sexp;
	let tail: ConsSexp = null;
	for (let at = sexp.length - 1; at >= 0; at -= 1) {
		const member = sexp[at];
		if (member === undefined) continue;
		tail = [cell(member), tail] as ConsSexp;
	}
	return tail;
}
