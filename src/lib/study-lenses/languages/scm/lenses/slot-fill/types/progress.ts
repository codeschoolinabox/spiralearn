import type { SexpPath } from '../../../lib/skimming/types.js';

/**
 * Where a board stands: which slots are filled, by which chip, and how many
 * placements were refused.
 *
 * @remarks
 * Only ever the core's own — the empty progress, or one a placement returned.
 * `filled` has no inherited members, so a path from the page that is no slot
 * reads as unfilled.
 */
type Progress = {
	/** Slot path → the id of the chip that fills it. */
	readonly filled: Readonly<Record<SexpPath, string>>;
	/** How many placements were refused because the texts differed. */
	readonly refused: number;
};

export default Progress;
