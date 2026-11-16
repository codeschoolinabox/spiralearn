import type EvaluationSpec from '../../types/evaluation-spec.js';

import type EnvironmentOptions from './environment-options.js';

/** The kind's spec, widened with the environment evaluator's options. */
type EnvironmentSpec = EvaluationSpec & {
	readonly options?: EnvironmentOptions;
};

export default EnvironmentSpec;
