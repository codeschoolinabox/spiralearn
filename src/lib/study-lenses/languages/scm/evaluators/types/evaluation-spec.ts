import type { ReadSuccess } from '../../lib/reading/types.js';

/**
 * What a Scheme evaluator is driven with: the source, the reader's success for
 * it, and two optional bounds. The caller guarantees that `read` is what the
 * reader read from `source`; an evaluator does not read it again. An evaluator
 * widens it with optional members only, so every widened evaluator stays
 * assignable to the bare kind.
 */
type EvaluationSpec = {
	/** The program's text, echoed on the handle so spans can be shown. */
	readonly source: string;

	/** What the reader read from `source`: its datums and their spans. */
	readonly read: ReadSuccess;

	/** Wall-clock budget in seconds; absent means `DEFAULT_SECONDS`. */
	readonly seconds?: number;

	/** The most machine steps a run may take; absent means `DEFAULT_STEPS`. */
	readonly steps?: number;
};

export default EvaluationSpec;
