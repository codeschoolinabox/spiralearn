import type { Sexp, SexpSequence } from '../../lib/skimming/types.js';

import BLANK from './blank.js';
import type Progress from './types/progress.js';
import type Puzzle from './types/puzzle.js';

/** The open slots below one branch: each step taken from it, and what lies past. */
type OpenSteps = Map<string, OpenSteps>;

/** One branch being rebuilt: the tree's own, what lies below, the new one. */
type Rebuild = {
	readonly source: readonly Sexp[];
	readonly steps: OpenSteps;
	readonly branch: Sexp[];
};

/**
 * The puzzle's tree with every open slot's leaf replaced by the blank.
 *
 * @remarks
 * An open slot is a slot the progress has no own entry for. Its leaf becomes
 * the blank ([`BLANK`](./blank.ts)), one text for every slot whatever it hides;
 * a filled slot shows its leaf again, and every other leaf stays as written.
 *
 * With no open slot — nothing lifted, or every slot filled — the result is the
 * puzzle's tree itself. Otherwise it is a new sequence, frozen shallowly: each
 * branch on a path to an open slot is rebuilt as a new array, frozen shallowly
 * too, and every other branch — one that leads only to filled slots included —
 * is the tree's own, by reference.
 *
 * The walk is iterative, so a tree of any depth works (DOCS § Structural
 * constraints, "Depth-safe throughout"). The tree is never changed and never
 * frozen: a branch shared from a tree the caller left mutable stays mutable.
 */
export default function blankTree(
	puzzle: Puzzle,
	progress: Progress,
): SexpSequence {
	const steps = openStepsOf(puzzle, progress);
	if (steps.size === 0) return puzzle.tree;

	const sequence: Sexp[] = [];
	// The list grows while it is walked, and an array's `for...of` visits what
	// is appended; that queue is how the rebuild stays iterative.
	const rebuilds: Rebuild[] = [
		{ source: puzzle.tree, steps, branch: sequence },
	];
	for (const { source, steps: below, branch } of rebuilds) {
		for (const [index, child] of source.entries()) {
			branch.push(blankedChild(child, below.get(String(index)), rebuilds));
		}
	}
	for (const { branch } of rebuilds) Object.freeze(branch);
	return sequence;
}

/** What one child becomes, given the open slots at or below it, if any. */
function blankedChild(
	child: Sexp,
	steps: OpenSteps | undefined,
	rebuilds: Rebuild[],
): Sexp {
	if (steps === undefined) return child;
	if (typeof child === 'string') return BLANK;
	const branch: Sexp[] = [];
	rebuilds.push({ source: child, steps, branch });
	return branch;
}

/** A trie of the steps to every open slot; empty when no slot is open. */
function openStepsOf(puzzle: Puzzle, progress: Progress): OpenSteps {
	const root: OpenSteps = new Map();
	for (const { path } of puzzle.slots) {
		if (Object.hasOwn(progress.filled, path)) continue;
		let node = root;
		for (const step of path.split('.').slice(1)) {
			const next: OpenSteps = node.get(step) ?? new Map<string, OpenSteps>();
			node.set(step, next);
			node = next;
		}
	}
	return root;
}
