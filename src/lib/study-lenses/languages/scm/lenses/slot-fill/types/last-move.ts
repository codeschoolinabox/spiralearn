import type Chip from './chip.js';
import type Placement from './placement.js';

/**
 * The learner's last move: the chip they put down, and what became of it.
 */
type LastMove = {
	readonly chip: Chip;
	readonly placement: Placement;
};

export default LastMove;
