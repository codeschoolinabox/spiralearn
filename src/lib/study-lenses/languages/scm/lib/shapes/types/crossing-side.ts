import type { SexpSequence, SpansByPath } from '../../skimming/types.js';

/**
 * One side of a crossing: a tree in one shape, with each sexp's span.
 *
 * @remarks
 * Named so the two crossings cannot drift apart in what they accept. The cons
 * side is the cons tree re-shaped for a generic drawing, in element terms.
 */
type CrossingSide = {
	readonly tree: SexpSequence;
	readonly spans: SpansByPath;
};

export default CrossingSide;
