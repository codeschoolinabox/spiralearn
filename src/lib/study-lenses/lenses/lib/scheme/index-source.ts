import type {
	SexpSequence,
	SpansByPath,
} from '../../../lib/scheming/skimming/types.js';

import type { SourceIndex } from './types.js';

/**
 * Decide which sexp owns each character of the source, and how deep it sits.
 *
 * @remarks
 * Fills a per-character array in PRE-ORDER, so a child overwrites its parent and
 * each slot ends up holding the INNERMOST owner. Characters owned by nobody stay
 * `null` and must render inert rather than being attributed to a neighbour.
 *
 * WHAT IS ACTUALLY UNOWNED is narrower than it first appears, and the
 * correction matters to every drawing made over the text:
 *
 * - comments and the whitespace between top-level forms ARE `null` —
 *   `'(a b) ; note'` leaves indices 5..11 unowned;
 * - a dropped `'` prefix is NOT `null` when it sits inside a form, because the
 *   enclosing branch's span covers it: `"(a ')"` gives index 3 to `$.0`. Only a
 *   TOP-LEVEL dropped prefix is unowned.
 *
 * ⚠ So **ownership does not answer what the reader kept**, and an earlier draft
 * of this module conflated the two. A dropped character has an owner exactly as
 * a bracket does. The residue channel answers the second question separately —
 * see `Residue` in `./types.js`.
 *
 * Highlighting from this index is by **offset containment, not path prefix**.
 * Prefix happens to work for inner whitespace; containment is the honest rule.
 *
 * `depth` advances only for branches, so a leaf's characters carry the depth of
 * the form enclosing them. A quoted form genuinely IS a level: in
 * `(display '(1 2 (3 4)))` the paren after the quote is depth 3, not 2.
 *
 * Salvaged from a prototype that was retired for an unrelated defect; this index
 * was the one thing worth keeping out of it.
 */
export default function indexSource(
	_source: string,
	_tree: SexpSequence,
	_spans: SpansByPath,
): SourceIndex {
	throw new Error('indexSource: not implemented');
}
