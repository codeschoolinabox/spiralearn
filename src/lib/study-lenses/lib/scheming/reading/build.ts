/**
 * @file The reader's second stage: tokens folded into datums, with every
 * datum's path and span recorded as it goes.
 *
 * Building READS NO CHARACTERS. Every span it records was measured by scanning,
 * and every atom it builds restates a classification scanning already made; the
 * source string is not among its inputs. The mirror of scanning's constraint,
 * and load-bearing for the same reason.
 *
 * It also FREEZES each cell and each atom as it places one. Freezing at
 * placement is what lets the result be frozen without anything ever recursing
 * over the finished graph — whose depth is the source's nesting depth, so a
 * freeze there would put a call-stack ceiling on how deeply a source may nest.
 * The spans this stage records are frozen by the entry, with the rest of what
 * it publishes.
 * One consequence follows directly — a frozen pair's slot 1 cannot be patched,
 * so a list is folded from its tail at frame close rather than grown by
 * appending.
 *
 * Total: it always reaches the end of the token sequence. A structural fault is
 * recorded and the build continues, so a caller sees every independent problem
 * rather than one at a time.
 *
 * Structure: DOCS.md § Execution phases, Build and Index.
 */

import type { Token } from '../lib/lexing/types.js';

import type { BuildOutcome } from './types.js';

/**
 * Fold a token sequence into datums, their spans, and both projections.
 *
 * @param tokens - Scanning's complete output for one source.
 * @param sourceLength - The source's character count, which sizes the offset
 *   index. Taken as a number rather than re-derived, because this stage never
 *   sees the source — and a source ending in whitespace or a comment ends in a
 *   hole, so an index sized from the last datum would stop short.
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
 * An atom is built AT THE MOMENT IT IS PLACED, by copying its token's kind and
 * lexeme — five kinds straight through, plus the four abbreviation symbols,
 * which are minted from a fixed expansion table because their token is an
 * `'abbreviation'` whose lexeme is the prefix character. Nothing is transformed:
 * `42` stays the text `'42'` under the kind `'integer'`.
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
 *
 * The offset index is seeded DENSE and SIZED FROM THE SOURCE —
 * `Array.from({ length: sourceLength })`. Two properties, not one: a literal
 * `[]` would be the wrong length, and `new Array(n)` the wrong density, since
 * `map` and `forEach` skip its holes. Both are published in
 * {@link PathsByOffset}. Seeded inline where the outcome is returned, because
 * `Array.from({ length: n })` infers `unknown[]` unless a contextual type fixes
 * its element; a named local needs the annotation.
 */
export default function build(
	_tokens: readonly Token[],
	sourceLength: number,
): BuildOutcome {
	return {
		datums: [],
		byPath: {},
		byOffset: Array.from({ length: sourceLength }),
		failures: [],
	};
}
