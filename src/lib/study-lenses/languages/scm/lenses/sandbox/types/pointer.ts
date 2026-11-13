import type { SexpPath } from '../../../lib/skimming/types.js';

/**
 * Where the learner points in the direct drawing panel: the hovered and the
 * selected path, in the grammar of the shape on screen.
 *
 * @remarks
 * Kept by the panel alone and never handed to the harness: the panel crosses
 * nothing, so a cons path must not reach the harness's elements-grammar state.
 * It starts empty whenever the shape on screen or the program changes, so a
 * path never reaches a drawing in another grammar or another program.
 */
type Pointer = {
	readonly hovered: SexpPath | null;
	readonly selected: SexpPath | null;
};

export default Pointer;
