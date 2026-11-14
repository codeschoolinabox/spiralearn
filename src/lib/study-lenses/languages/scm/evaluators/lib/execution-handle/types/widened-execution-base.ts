import type ExecutionBase from '../../../types/execution-base.js';

/** A result-only handle with the evaluator's installed extras. */
type WidenedExecutionBase<
	TResult,
	TExtras extends object,
> = ExecutionBase<TResult> & TExtras;

export default WidenedExecutionBase;
