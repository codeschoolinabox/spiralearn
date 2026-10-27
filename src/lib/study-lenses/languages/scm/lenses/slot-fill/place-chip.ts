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
	puzzle: Puzzle,
	progress: Progress,
	chipId: string,
	slotPath: SexpPath,
): Placement {
	const slot = puzzle.slots.find((candidate) => candidate.path === slotPath);
	if (slot === undefined) {
		return ignore(progress, 'not-a-slot');
	}
	const chip = puzzle.bank.find((piece) => piece.id === chipId);
	if (chip === undefined) {
		return ignore(progress, 'not-a-chip');
	}
	if (Object.hasOwn(progress.filled, slotPath)) {
		return ignore(progress, 'slot-filled');
	}
	if (Object.values(progress.filled).includes(chipId)) {
		return ignore(progress, 'chip-used');
	}
	if (chip.text !== slot.text) {
		return Object.freeze({
			outcome: 'refused',
			progress: Object.freeze({
				filled: progress.filled,
				refused: progress.refused + 1,
			}),
		});
	}
	return Object.freeze({
		outcome: 'placed',
		progress: Object.freeze({
			filled: fillSlot(progress.filled, slotPath, chipId),
			refused: progress.refused,
		}),
	});
}

function ignore(
	progress: Progress,
	reason: Extract<Placement, { outcome: 'ignored' }>['reason'],
): Placement {
	return Object.freeze({
		outcome: 'ignored',
		reason,
		progress: Object.freeze({
			filled: progress.filled,
			refused: progress.refused,
		}),
	});
}

// No prototype, so a path like `__proto__` is an ordinary key; frozen shallowly
// because its values are strings.
function fillSlot(
	filled: Progress['filled'],
	slotPath: SexpPath,
	chipId: string,
): Progress['filled'] {
	return Object.freeze(
		Object.assign(Object.create(null) as Record<SexpPath, string>, filled, {
			[slotPath]: chipId,
		}),
	);
}
