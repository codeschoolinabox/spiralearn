import type BoardContext from './types/board-context.js';
import type BoardCopy from './types/board-copy.js';
import type LastMove from './types/last-move.js';
import type Progress from './types/progress.js';
import type Puzzle from './types/puzzle.js';

/**
 * What the board says: the task, where it stands, what it cannot offer, how
 * much is hidden, the last move's outcome and, once solved, the chips that
 * never had a slot.
 */
export default function describeBoard(
	_puzzle: Puzzle,
	_progress: Progress,
	_last: LastMove | undefined,
	_context: BoardContext,
): BoardCopy {
	throw new Error('describeBoard: not implemented');
}
