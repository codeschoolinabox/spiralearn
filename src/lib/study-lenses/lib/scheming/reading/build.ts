/**
 * @file The reader's second stage: tokens folded into datums, with every
 * datum's path and span recorded as it goes.
 *
 * Building READS NO CHARACTERS. Every span it records was measured by scanning;
 * its inputs are the token sequence and the resolved configuration, and the
 * source string is not among them. The mirror of scanning's constraint, and
 * load-bearing for the same reason.
 *
 * It also FREEZES each cell as it places one: this is the only stage that knows
 * which objects are its own, so freezing here is what lets "never touch what an
 * enlivener returned" hold with no deep-freeze traversal and no exception set
 * anywhere. One consequence follows directly — a frozen pair's slot 1 cannot be
 * patched, so a list is folded from its tail at frame close rather than grown
 * by appending.
 *
 * Total: it always reaches the end of the token sequence. A structural fault is
 * recorded and the build continues, so a caller sees every independent problem
 * rather than one at a time.
 *
 * Structure: DOCS.md § Execution phases, phases 3 and 4.
 */

import type { BuildOutcome, ResolvedReadConfig, Token } from './types.js';

/**
 * Fold a token sequence into datums, their spans, and both projections.
 *
 * @param tokens - Scanning's complete output for one source.
 * @param sourceLength - The source's character count, which sizes the offset
 *   index. Taken as a number rather than re-derived, because this stage never
 *   sees the source — and a source ending in whitespace or a comment ends in a
 *   hole, so an index sized from the last datum would stop short.
 * @param config - Fully resolved factories, no optional fields remaining.
 * @returns The datum graph, both span projections, and every structural
 *   failure, the failures in source order — span start, then span end — not in
 *   the order the fold found them. The datums are PROVISIONAL — settling
 *   discards them whenever `failures` is non-empty.
 *
 * @remarks
 * Frames: an open delimiter pushes one, a matching close pops it. A close of the
 * wrong kind records `'delimiter-mismatch'` and pops anyway, so one typo yields
 * one failure. A close with no frame records `'unexpected-close'` and is
 * discarded. Every frame still open when the tokens run out records its own
 * `'unclosed-list'`.
 *
 * A factory is called for each atom AT THE MOMENT THAT ATOM IS PLACED — so it
 * never runs for a datum a datum-comment marker discards, and it does run on a
 * read that will ultimately refuse, since this stage cannot know that yet. A
 * factory that throws is caught here and becomes `'enlivening-failed'` at that
 * lexeme's span.
 *
 * Spans: a written datum spans its own text; a structural one spans what it
 * contains, and a SYNTHESIZED terminating empty list is zero-width at the end
 * of its sibling `car` — never at the closing delimiter, which an abbreviation
 * has none of, and never at the end of its parent's span, which is the same
 * offset except in a one-element list. A literally written `()` in tail
 * position, as in `(1 . ())`, is a written datum and keeps its own two
 * characters. Only written datums enter the offset index.
 *
 * An `'unclosed-list'` failure spans its open delimiter alone: this stage reads
 * no characters, so it has no position for the end of the source.
 */
export default function build(
	_tokens: readonly Token[],
	_sourceLength: number,
	_config: ResolvedReadConfig,
): BuildOutcome {
	throw new Error('build: not implemented');
}
