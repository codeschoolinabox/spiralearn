import type EvaluationSpec from '../../types/evaluation-spec.js';

import type SubstitutionOptions from './substitution-options.js';

/** The kind's spec, widened with the substitution evaluator's options. */
type SubstitutionSpec = EvaluationSpec & {
	readonly options?: SubstitutionOptions;
};

export default SubstitutionSpec;
