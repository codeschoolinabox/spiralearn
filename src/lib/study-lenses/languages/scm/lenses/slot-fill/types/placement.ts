import type Progress from './progress.js';

/**
 * The outcome of putting one chip in one slot, and the progress after it.
 *
 * @remarks
 * Three outcomes. `placed`: the chip now fills the slot. `refused`: the texts
 * differ, and the refusal is counted. `ignored`: nothing changed, for the reason
 * given — the move named no slot, no chip, a filled slot or a used chip.
 */
type Placement =
	| {
			readonly outcome: 'placed' | 'refused';
			readonly progress: Progress;
	  }
	| {
			readonly outcome: 'ignored';
			readonly reason:
				| 'not-a-slot'
				| 'not-a-chip'
				| 'slot-filled'
				| 'chip-used';
			readonly progress: Progress;
	  };

export default Placement;
