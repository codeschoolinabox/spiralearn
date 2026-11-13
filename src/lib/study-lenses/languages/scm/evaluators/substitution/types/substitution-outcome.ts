import type EvaluationOutcome from '../../types/evaluation-outcome.js';

/** How a run ended: the kind's outcomes, and the model break. */
type SubstitutionOutcome = EvaluationOutcome | 'model-break';

export default SubstitutionOutcome;
