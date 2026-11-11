import type { SourceFailure } from '../../lib/lexing/types.js';

/**
 * A skim with failures, refused: no tree is expanded.
 *
 * @remarks
 * An expansion of a partial tree would draw a program the learner did not
 * write, so a skim with any failure is refused whole and its failures are
 * handed back as a deep frozen copy — a new array of new failure records, each
 * with a new copy of its span, deep-equal to the skim's and frozen at every
 * depth; the skim's own array, failures and spans are left as they were.
 */
type RefusedResult = {
	readonly ok: false;
	readonly failures: readonly SourceFailure[];
};

export default RefusedResult;
