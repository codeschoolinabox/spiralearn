import type { Snippet } from '../../../contracts/snippet/types.js';

/**
 * The caller's injected judge of a candidate: it resolves the findings, one
 * text each, and none for a candidate it accepts.
 *
 * @remarks
 * The caller wraps whatever it judges by — a language level, an embodiment's,
 * a lens' or an evaluator's applicability — into this one function. coaithor
 * relays the findings to the model as text and never interprets them. A
 * rejection is an infrastructure fault: the request rejects with it, unless
 * the request's signal fired first; then it resolves `aborted`.
 */
type Check = (
	candidate: Snippet,
	options: { readonly signal?: AbortSignal },
) => Promise<readonly string[]>;

export default Check;
