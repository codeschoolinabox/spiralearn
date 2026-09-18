import type {
	ConsSpansByPath,
	SpansByPath,
} from '../../../lib/scheming/skimming/types.js';

/**
 * Re-key a cons span index so a generic consumer can read it.
 *
 * @remarks
 * A brand-stripping re-key and nothing else — the paths are unchanged
 * strings, and every span they name is the span it always was.
 *
 * ⚠ This is the one place the brand is deliberately dropped. THE INVARIANT THAT
 * MAKES IT SAFE, stated here rather than left in the frozen source: everything
 * in one render — tree, spans, hover, marks, blanks — is in ONE SHAPE's terms,
 * chosen together. Mixing the two grammars is what the brand forbids; choosing
 * one is not. Upstream measured that the brand guards only one direction
 * anyway, so a consumer drawing both shapes must hold this invariant itself. Handing the result to a
 * consumer that also holds element-grammar paths is the mix-up the brand
 * exists to prevent, and nothing at runtime will report it: the same text
 * names a different node under each grammar, both resolve, and both yield a
 * span.
 *
 * ⚠ The upstream path type documents its casts as *"confined to this module
 * and to tests"*. This module makes that false. Whether the brand should be
 * extended to cover the crossing is **open** — see the loss ledger.
 */
export default function consSpansAsSpans(_spans: ConsSpansByPath): SpansByPath {
	throw new Error('consSpansAsSpans: not implemented');
}
