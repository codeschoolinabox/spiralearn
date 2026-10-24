import type { SourceFailure } from '../../lib/lexing/types.js';

/**
 * A skim with failures, refused: no tree is expanded.
 *
 * @remarks
 * An expansion of a partial tree would draw a program the learner did not
 * write, so a skim with any failure is refused whole and its failures are
 * handed back unchanged.
 */
type RefusedResult = {
	readonly ok: false;
	readonly failures: readonly SourceFailure[];
};

export default RefusedResult;
