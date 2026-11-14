/**
 * `main`'s answer for a spec it cannot serve, in the evaluator's own words —
 * returned instead of a handle, never thrown.
 */
type EvaluatorRefusal = {
	readonly refused: true;
	readonly reason: string;
};

export default EvaluatorRefusal;
