import type Progress from './types/progress.js';
import type Puzzle from './types/puzzle.js';

/**
 * Whether every slot of a puzzle is filled.
 */
export default function isSolved(
	_puzzle: Puzzle,
	_progress: Progress,
): boolean {
	throw new Error('isSolved: not implemented');
}
