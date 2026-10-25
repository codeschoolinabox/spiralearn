import type { SexpSequence } from '../../lib/skimming/types.js';

import type Progress from './types/progress.js';
import type Puzzle from './types/puzzle.js';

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
	_puzzle: Puzzle,
	_progress: Progress,
): SexpSequence {
	throw new Error('blankTree: not implemented');
}
