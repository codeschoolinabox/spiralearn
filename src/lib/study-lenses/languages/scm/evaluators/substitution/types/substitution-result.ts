import type Heap from '../../../lib/evaluating/types/heap.js';
import type { DatumPath } from '../../../lib/reading/types.js';
import type LambdaProcedure from '../../../lib/substituting/types/lambda-procedure.js';
import type ModelBreakCause from '../../../lib/substituting/types/model-break-cause.js';
import type SubstitutionValue from '../../../lib/substituting/types/substitution-value.js';

import type SubstitutionError from './substitution-error.js';
import type SubstitutionEvent from './substitution-event.js';
import type SubstitutionOutcome from './substitution-outcome.js';

/**
 * The whole record of a run: how it ended, every event emitted, and the
 * program's last value — its last top-level form's — written as Scheme
 * prints it.
 */
type SubstitutionResult = {
	readonly outcome: SubstitutionOutcome;

	/** True exactly when the outcome is `'complete'`. */
	readonly ok: boolean;

	readonly events: readonly SubstitutionEvent[];

	/** Machine steps taken, emitted or not. */
	readonly stepsTaken: number;

	/**
	 * The last top-level form's value; `null` when the run did not complete,
	 * when the last form is a definition, or when the program has no forms.
	 */
	readonly value: SubstitutionValue | null;

	/** `value` written as Scheme prints it, or `null` with it. */
	readonly text: string | null;

	/** The error the run ended on, for outcome `'error'`; otherwise `null`. */
	readonly error: SubstitutionError | null;

	/** Where and why the model broke, for outcome `'model-break'`; otherwise `null`. */
	readonly modelBreak: {
		readonly cause: ModelBreakCause;
		readonly datumPath: DatumPath | null;
	} | null;

	/** The run's pairs, for writing any value the events or the result hold. */
	readonly heap: Heap<LambdaProcedure>;
};

export default SubstitutionResult;
