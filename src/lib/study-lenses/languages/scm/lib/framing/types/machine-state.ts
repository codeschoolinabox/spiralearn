import type Heap from '../../evaluating/types/heap.js';
import type { DatumSequence } from '../../reading/types.js';

import type Closure from './closure.js';
import type ContinuationStack from './continuation-stack.js';
import type Control from './control.js';
import type FrameStore from './frame-store.js';
import type PromiseReference from './promise-reference.js';
import type PromiseStore from './promise-store.js';

/**
 * Everything the environment machine knows between two steps: the program,
 * which top-level form it is on, what it does next, the work waiting, and the
 * run's three stores.
 */
type MachineState = {
	readonly program: DatumSequence;
	/** The index of the top-level form being evaluated; `-1` before the first. */
	readonly formIndex: number;
	/** What the machine does next, or `null` between top-level forms. */
	readonly control: Control | null;
	readonly stack: ContinuationStack;
	/** The run's frames; the global frame is 0. Shared by every state of the run. */
	readonly frames: FrameStore;
	/** The run's promises. Shared by every state of the run. */
	readonly promises: PromiseStore;
	/** The run's pairs. Shared by every state of the run. */
	readonly heap: Heap<Closure | PromiseReference>;
	/** The id the next closure made will take. */
	readonly nextProcedureId: number;
};

export default MachineState;
