import type { SexpPath } from '../../lib/skimming/types.js';

import type Placement from './types/placement.js';
import type Progress from './types/progress.js';
import type Puzzle from './types/puzzle.js';

/**
 * Put one chip in one slot, matching by text, and say what happened.
 *
 * @remarks
 * The chip id and the slot path are strings from the page, so neither is
 * trusted. The move is checked in this order, and the first check it fails
 * ignores it, with that check's reason:
 *
 * 1. `not-a-slot` — no slot of the puzzle has that path;
 * 2. `not-a-chip` — no chip of the bank has that id;
 * 3. `slot-filled` — the progress has an own entry for that path;
 * 4. `chip-used` — the progress has an own entry naming that chip.
 *
 * Only a move that passes all four compares texts. When the chip's text is the
 * slot's, the move is `placed`; otherwise it is `refused`, and counted.
 * Matching is by text, so with both `x`s of `(* x x)` lifted, either `x` chip
 * fits either slot.
 *
 * A path or an id that names an inherited member — `constructor`, `__proto__`,
 * `toString` — is no slot and no chip: every lookup reads the puzzle's own
 * slots and chips and the progress's own entries.
 *
 * Progress is never mutated; every outcome returns a new progress, frozen.
 * `ignored` keeps both `filled` (the given record itself) and `refused`.
 * `refused` keeps `filled` itself and adds one to `refused`. `placed` keeps
 * `refused`, and its `filled` is a new record with no prototype, frozen,
 * holding every earlier entry and the path → chip id. The placement is frozen
 * too, and the puzzle is never changed.
 */
export default function placeChip(
	_puzzle: Puzzle,
	_progress: Progress,
	_chipId: string,
	_slotPath: SexpPath,
): Placement {
	throw new Error('placeChip: not implemented');
}
