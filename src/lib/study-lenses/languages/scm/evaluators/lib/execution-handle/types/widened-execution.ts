import type Execution from '../../../types/execution.js';

/** A streaming handle with the evaluator's installed extras. */
type WidenedExecution<TEvent, TResult, TExtras extends object> = Execution<
	TEvent,
	TResult
> &
	TExtras;

export default WidenedExecution;
