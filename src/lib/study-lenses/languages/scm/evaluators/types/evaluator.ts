import type EvaluationSpec from './evaluation-spec.js';
import type EvaluatorRefusal from './evaluator-refusal.js';
import type ExecutionBase from './execution-base.js';

/**
 * The kind envelope every Scheme evaluator satisfies. The members are readonly
 * function properties, not methods, so a spec widening's parameter stays
 * contravariant and a required addition fails to assign to the bare kind.
 */
type Evaluator<
	TSpec extends EvaluationSpec = EvaluationSpec,
	THandle extends ExecutionBase<unknown> = ExecutionBase<unknown>,
> = {
	readonly name: string;
	readonly applicability: (spec: TSpec) => boolean;
	readonly main: (spec: TSpec) => THandle | EvaluatorRefusal;
};

export default Evaluator;
