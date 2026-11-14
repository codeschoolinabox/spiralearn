/**
 * How a run ended — the outcomes every Scheme evaluator shares. An evaluator
 * whose model can stop for a reason of its own extends this union in its own
 * types.
 */
type EvaluationOutcome =
	| 'complete'
	| 'cancel'
	| 'timeout'
	| 'iteration-limit'
	| 'error';

export default EvaluationOutcome;
