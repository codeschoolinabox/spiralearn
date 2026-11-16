import type Heap from '../../../lib/evaluating/types/heap.js';
import type Closure from '../../../lib/framing/types/closure.js';
import type EnvironmentValue from '../../../lib/framing/types/environment-value.js';
import type FrameStore from '../../../lib/framing/types/frame-store.js';
import type PromiseReference from '../../../lib/framing/types/promise-reference.js';
import type PromiseStore from '../../../lib/framing/types/promise-store.js';
import type EvaluationOutcome from '../../types/evaluation-outcome.js';

import type EnvironmentError from './environment-error.js';
import type EnvironmentEvent from './environment-event.js';

/**
 * The whole record of a run: how it ended, every event emitted, the program's
 * last value — its last top-level form's — written as Scheme prints it, and
 * the run's stores, so any frame, promise or pair an event names can be read.
 */
type EnvironmentResult = {
	readonly outcome: EvaluationOutcome;
	/** True exactly when the outcome is `'complete'`. */
	readonly ok: boolean;
	readonly events: readonly EnvironmentEvent[];
	/** Machine steps taken, emitted or not. */
	readonly stepsTaken: number;
	/**
	 * The last top-level form's value; `null` when the run did not complete,
	 * when the last form is a definition, or when the program has no forms.
	 */
	readonly value: EnvironmentValue | null;
	/** `value` written as Scheme prints it, or `null` with it. */
	readonly text: string | null;
	/** The error the run ended on, for outcome `'error'`; otherwise `null`. */
	readonly error: EnvironmentError | null;
	/** The run's frames, as they stand at its end. */
	readonly frames: FrameStore;
	/** The run's promises, as they stand at its end. */
	readonly promises: PromiseStore;
	/** The run's pairs, as they stand at its end. */
	readonly heap: Heap<Closure | PromiseReference>;
};

export default EnvironmentResult;
