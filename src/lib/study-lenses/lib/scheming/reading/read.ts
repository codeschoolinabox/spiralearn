/**
 * @file The reader's public entry point — a whole Scheme source string in, the
 * datums it contains out, or a list of everything wrong with it.
 *
 * There are no barrel files in this tree, so this path IS the public surface a
 * consumer imports. Its two stages are `../lib/lexing/scan.ts` — a seam shared
 * with `skimming/`, one tier down — and `build.ts` beside this file; a consumer
 * may reach either but has no reason to.
 *
 * This file owns the two things neither stage does: merging the two failure
 * lists in source order, and freezing what it publishes. It does not freeze the
 * cells or the atoms — the structural stage froze each as it placed one,
 * because the datum graph's depth is the source's and nothing may recurse over
 * it. Everything else it freezes COMPLETELY: the result object, every container
 * that result carries, and every span and every failure, each to the bottom. A
 * span holds two position objects and a failure holds a span, so a one-level
 * `Object.freeze` would hand a consumer a mutable line number. The depth is
 * fixed by the type rather than by the source, which is exactly what makes a
 * recursive freeze safe here and forbidden over the graph.
 *
 * It takes ONE argument. There is nothing to configure and no code to inject,
 * so the only throw left is a source that is not a string.
 *
 * Structure: DOCS.md § Execution phases, Settle.
 */

import scan from '../lib/lexing/scan.js';
import type { SourceFailure, SourceSpan } from '../lib/lexing/types.js';

import build from './build.js';
import type {
	BuildOutcome,
	ReadFailureReport,
	ReadResult,
	ReadSuccess,
} from './types.js';

/**
 * Read a whole source string into the sequence of datums it contains.
 *
 * @param source - The raw Scheme text, complete.
 * @returns On success, the datums with both span projections. On failure, every
 *   independent problem found, in source order, and NO DATUMS — reading is
 *   never partial.
 * @throws {TypeError} If `source` is not a string. A malformed CALL is an
 *   infrastructure fault, and this is the only one the module can meet; every
 *   malformed-source condition is a returned value.
 *
 * @remarks
 * DIVERGES FROM SCHEME DELIBERATELY: Scheme's `read` takes ONE datum from a
 * port. This one drains a whole string. It is not a port, holds no position
 * between calls, and has no end-of-file object.
 *
 * The result is plain nested data, never a syntax tree: a pair is the
 * two-element array `[car, cdr]`, the empty list is `null`, and an atom is the
 * record `{ k, l }` — what the lexical stage classified it as, and the text it was
 * written with. Nothing here turns `'42'` into the number 42. `'(1 2 3)` reads
 * as the two-element list `(quote (1 2 3))` and stops — nothing marks the inner
 * list as data, because that is the evaluator's question.
 *
 * Locations never sit on a datum. They reach a caller through `byPath` and
 * `byOffset` beside the datums, and through each failure's span.
 */
export default function read(source: string): ReadResult {
	guardSource(source);

	const lexical = scan(source);
	const structural = build(lexical.tokens, source.length);
	const [first, ...rest] = mergeFailures(lexical.failures, structural.failures);

	if (first !== undefined) {
		return refuse([first, ...rest]);
	}

	return publish(structural);
}

/**
 * Refuse a call whose source is not a string.
 *
 * THIS RESTATES A GUARD THE LEXICAL STAGE ALREADY HAS, deliberately.
 * `scan` refuses the same call with `'scan: source must be a string'`, and this
 * path is the one a consumer imports — a caller who never reached for the
 * lexical stage should not be told the name of one. `scan`'s own guard stays
 * where it is because `scan` is a public surface too, shared with `skimming/`.
 */
function guardSource(source: string): void {
	if (typeof source !== 'string') {
		throw new TypeError('read: source must be a string');
	}
}

/**
 * The two stages' failure lists as one, in the order the contract fixes: by
 * span start, then by span end, then LEXING'S BEFORE BUILDING'S.
 *
 * The third tie-break is this file's alone. `build.ts`'s `orderFailures`
 * spells the first two and structurally cannot spell the third, because no
 * lexical failure is ever in its scope [read: `build.ts` § orderFailures].
 *
 * IT IS SPELLED BY THE CONCATENATION ORDER, NOT BY A TAG. `toSorted` is stable,
 * so two failures agreeing on both ends keep the order they arrived in, and
 * lexing's arrive first. Nothing on a failure records which stage made it, and
 * nothing needs to.
 *
 * NO SOURCE CAN REACH THAT CLAUSE, as far as anyone has been able to construct
 * [AR-3, increment 25, reasoned not measured]: a structural failure's span is
 * copied from a token that lexing successfully produced, and a lexical
 * failure covers a range that produced no token, so one range cannot carry
 * both. The clause is contract rather than reachable behaviour — do not delete
 * it as dead code, and do not expect a test to cover it.
 */
function mergeFailures(
	lexical: readonly SourceFailure[],
	structural: readonly SourceFailure[],
): readonly SourceFailure[] {
	return [...lexical, ...structural].toSorted(
		(left, right) =>
			left.span.start - right.span.start || left.span.end - right.span.end,
	);
}

/**
 * A refusal: every problem found, and nothing else.
 *
 * READING IS NEVER PARTIAL — every datum and every span built along the way is
 * discarded here rather than published beside the failures. An evaluator must
 * never be handed a half-read program.
 *
 * The list arrives as a non-empty tuple because the caller destructured a head
 * off it; `length > 0` does not narrow an array to that type, and reaching for
 * `as` instead would be the kind of cast this module bans.
 */
function refuse(
	failures: readonly [SourceFailure, ...SourceFailure[]],
): ReadFailureReport {
	for (const failure of failures) {
		freezeFailure(failure);
	}

	Object.freeze(failures);

	return Object.freeze({ ok: false as const, failures });
}

/**
 * A success: the datums and both projections, frozen to the depth their types
 * fix.
 *
 * THE CONTAINERS ARE THE STRUCTURAL STAGE'S OWN, PASSED THROUGH RATHER THAN
 * REBUILT. `byPath` is built on a null prototype there [read: `build.ts`
 * § spansByPath; `scheming/DOCS.md` § Structural constraints, human ruling
 * 2026-09-17], and copying it into a fresh object literal here would silently
 * give it `Object.prototype` back — at which point a consumer holding an
 * arbitrary path string reads `byPath['toString']` as a `SourceSpan` and
 * crashes a frame later on `.start`.
 *
 * The spans need freezing here because nothing else has frozen them: the
 * lexical stage freezes nothing at all, and the structural stage freezes cells,
 * atoms and its own failure records but never a span.
 */
function publish(outcome: BuildOutcome): ReadSuccess {
	for (const span of Object.values(outcome.byPath)) {
		if (span !== undefined) {
			freezeSpan(span);
		}
	}

	return Object.freeze({
		ok: true as const,
		datums: Object.freeze(outcome.datums),
		byPath: Object.freeze(outcome.byPath),
		byOffset: Object.freeze(outcome.byOffset),
	});
}

/**
 * One failure, frozen to the bottom — the record, its span, and the span's two
 * positions.
 *
 * BOTH STAGES' FAILURES REACH HERE AND THEY ARRIVE DIFFERENTLY FROZEN. The
 * structural stage freezes each failure record as it makes one but never that
 * record's span, which it copied from a token; the lexical stage freezes
 * nothing. Freezing unconditionally is cheaper than knowing which is which, and
 * `Object.freeze` on an already-frozen object is a no-op.
 */
function freezeFailure(failure: SourceFailure): void {
	freezeSpan(failure.span);
	Object.freeze(failure);
}

/**
 * One span, frozen to the bottom — the span and its two positions.
 *
 * THE DEPTH IS FIXED BY THE TYPE, NOT BY THE SOURCE, which is the whole reason
 * this is allowed to recurse where `@utils/freeze-in-place` is banned. A span
 * is three objects deep and always will be; the datum graph is as deep as
 * somebody's parentheses.
 *
 * SO WHY NOT CALL THE UTILITY HERE, WHERE IT WOULD BE CORRECT? It would: on a
 * span it produces byte-for-byte this function's result [measured, AR-4 at
 * increment 25], and `scan.ts`'s header already scopes DEV.md § 13 rather than
 * overriding it — *"correct at a depth the type fixes and forbidden over a
 * consumer's graph"*. The reason is that the utility's bound lives in its
 * ARGUMENT and this one's lives in its SIGNATURE. `freezeInPlace` walks
 * whatever it is handed, so its safety here is a standing promise about every
 * future call site in a file that also holds the datum graph; hand it a located
 * record or a datum by mistake and deep input overflows the stack. Hand
 * `freezeSpan` the same thing and it does not compile. In the one file whose
 * governing constraint is that no freeze may recurse to a depth the source
 * chooses, the spelling that cannot be misused is worth six lines.
 */
function freezeSpan(span: SourceSpan): void {
	Object.freeze(span.startPosition);
	Object.freeze(span.endPosition);
	Object.freeze(span);
}
