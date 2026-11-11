import type Progress from './types/progress.js';
import type Puzzle from './types/puzzle.js';

/**
 * Whether every slot of a puzzle is filled.
 *
 * @remarks
 * Solved when the puzzle has at least one slot and the progress has an own
 * entry for every slot's path. A puzzle with no slot — a tree with no leaf, or
 * a fraction of zero — is never solved, so the board never congratulates a
 * learner who did nothing.
 */
export default function isSolved(puzzle: Puzzle, progress: Progress): boolean {
	return (
		puzzle.slots.length > 0 &&
		puzzle.slots.every((slot) => Object.hasOwn(progress.filled, slot.path))
	);
}
