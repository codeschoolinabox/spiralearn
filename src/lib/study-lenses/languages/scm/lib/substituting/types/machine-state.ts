import type Heap from '../../evaluating/types/heap.js';
import type { DatumSequence } from '../../reading/types.js';

import type LambdaProcedure from './lambda-procedure.js';
import type SubstitutionValue from './substitution-value.js';
import type Term from './term.js';

/**
 * Everything the substitution machine knows between two steps: the program,
 * which top-level form it is on, that form's expression as rewritten so far,
 * and the global names bound so far.
 */
type MachineState = {
	readonly program: DatumSequence;

	/** The index of the top-level form being evaluated; `-1` before the first. */
	readonly formIndex: number;

	/** The current form's expression, or `null` between forms. */
	readonly expression: Term | null;

	/** The name a `(define name expression)` form will bind, while it runs. */
	readonly defining: string | null;

	/** The global names bound so far, on a null-prototype record. */
	readonly globals: Readonly<Record<string, SubstitutionValue>>;

	/** The run's pairs. */
	readonly heap: Heap<LambdaProcedure>;

	/** The id the next lambda made will take. */
	readonly nextProcedureId: number;
};

export default MachineState;
