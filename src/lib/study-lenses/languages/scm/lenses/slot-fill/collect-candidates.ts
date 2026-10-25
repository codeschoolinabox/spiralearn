import type { Sexp, SexpPath, SexpSequence } from '../../lib/skimming/types.js';

import type Candidate from './types/candidate.js';

// A member still to be walked, with the path it sits at.
type Pending = {
	readonly sexp: Sexp;
	readonly path: SexpPath;
};

/**
 * Every leaf of a tree with its path, in document order — what a puzzle may
 * lift.
 *
 * @remarks
 * Every string in the tree is a leaf, and every leaf is a candidate: an
 * abbreviation's marker, a dot and a string with its quotes included. Nothing
 * is skipped and nothing is classified; `text` is the leaf exactly as the tree
 * holds it.
 *
 * Document order is the order the leaves are written in: a branch's members
 * left to right, every leaf of a nested branch before its next sibling. An
 * empty branch holds no leaf and adds nothing.
 *
 * A path is `$`, then a `.` and the member's index for each step down — the
 * sequence's index first, then one index per branch: `$.0.1.2`. Indices are
 * decimal, so a branch's eleventh member is `.10`.
 *
 * The walk is iterative, so a tree is walked whole however deep it nests
 * (DOCS § Structural constraints, "Depth-safe throughout").
 *
 * Each candidate, and the array, is frozen shallowly. The tree is neither
 * changed nor frozen.
 */
export default function collectCandidates(
	tree: SexpSequence,
): readonly Candidate[] {
	const candidates: Candidate[] = [];
	const pending: Pending[] = [];
	pushMembers(pending, tree, '$');
	for (let next = pending.pop(); next !== undefined; next = pending.pop()) {
		if (typeof next.sexp === 'string') {
			candidates.push(Object.freeze({ path: next.path, text: next.sexp }));
		} else {
			pushMembers(pending, next.sexp, next.path);
		}
	}
	return Object.freeze(candidates);
}

// Pushed last to first, so the stack pops them first to last: that is what
// keeps every leaf of a nested branch ahead of its next sibling.
function pushMembers(
	pending: Pending[],
	members: readonly Sexp[],
	path: SexpPath,
): void {
	for (let index = members.length - 1; index >= 0; index -= 1) {
		pending.push({ sexp: members[index], path: `${path}.${index}` });
	}
}
