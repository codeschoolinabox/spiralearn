import type BoardContext from './types/board-context.js';
import type BoardCopy from './types/board-copy.js';
import type LastMove from './types/last-move.js';
import type Progress from './types/progress.js';
import type Puzzle from './types/puzzle.js';

/**
 * What the board says: the task, where it stands, what it cannot offer, how
 * much is hidden, the last move's outcome and, once solved, the chips that
 * never had a slot.
 *
 * @remarks
 * A chip's text is quoted as `“<text>”`. The words, exactly — `<n>` and `<m>`
 * are numerals, and `piece[s]` reads `piece` when the count it follows is 1,
 * `pieces` otherwise:
 *
 * - **task** — `Put each piece back where it belongs.`, one sentence, the same
 *   on every board.
 * - **status** — `<filled> of <slots> placed · <refused> refused`, `filled`
 *   counting the puzzle's slots the progress fills.
 * - **notes**, in this order, each when it holds: `Part of this program could
 *   not be read — the board shows what could.` when the context says the
 *   program is not complete; `This program has nothing to put back.` when the
 *   puzzle has no candidate, or else `Nothing is hidden — move the slider to
 *   hide some pieces.` when it has no slot; `This program offers only <n> of
 *   the <m> wrong piece[s] asked for.` (agreeing with `m`) when it has a slot
 *   and its decoys, the bank's chips beyond its slots, number `n` fewer than
 *   the `m` asked.
 * - **lifted** — `<slots> of <candidates> piece[s] hidden` (agreeing with
 *   `candidates`).
 * - **feedback** — once solved, `Solved — <slots> piece[s] back in place,
 *   <refused> refused along the way.` (agreeing with `slots`), whatever the last
 *   move; before, nothing without a last move, else by its outcome: placed,
 *   `“<text>” goes there.`; refused, `“<text>” does not go there — it is still
 *   in the bank.`; ignored, by its reason — `That is not a blank.`
 *   (not-a-slot), `That piece is not in the bank.` (not-a-chip), `That blank is
 *   already filled.` (slot-filled), `“<text>” is already placed.` (chip-used).
 * - **leftover** — once solved, the texts of the chips no slot holds, in bank
 *   order, unquoted; empty before.
 *
 * Learner copy: no word a learner would need a glossary for — none of the
 * package's machine vocabulary, and none of this module's own data words:
 * slot, chip, decoy, candidate, puzzle, progress, placement. (A quoted program
 * text is the program's own and may be any word.) Returns a new object,
 * frozen, its arrays frozen; nothing it is given is changed.
 */
export default function describeBoard(
	_puzzle: Puzzle,
	_progress: Progress,
	_last: LastMove | undefined,
	_context: BoardContext,
): BoardCopy {
	throw new Error('describeBoard: not implemented');
}
