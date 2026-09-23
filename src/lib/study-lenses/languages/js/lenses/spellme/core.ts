// cspell:ignore spellme

/**
 * The pure core of the `spellme` lens — the configuration factory, the
 * gate, and the phases the surface is a rendering of.
 *
 * @remarks Per the region's two-layer module convention, `core.ts`
 * imports no React. Tests run in vitest without jsdom (see
 * `./tests/core.test.ts`).
 */

import type {
	LensConfig,
	Recommendation,
	SerializableValue,
} from '../../../../contracts/lenses/types.js';
import cloneAndFreeze from '../../../../lib/utils/clone-and-freeze.js';
import freezeInPlace from '../../../../lib/utils/freeze-in-place.js';
import type { Facts } from '../../embodiments/js/types.js';
import type {
	InputElement,
	InputElementKind,
} from '../../lib/scanning/types.js';

import type {
	AdvancingKind,
	Claim,
	ClaimableKind,
	ClaimVerdicts,
	FallenElement,
	Fate,
	JudgedClaim,
	OneMoreAnswer,
	Provenance,
	SessionState,
	StreamElement,
	Verdict,
} from './types.js';

/**
 * Resolves the spellme lens's configuration — applies the two
 * documented defaults and merges overrides on top (overrides win).
 * Unknown fields are preserved verbatim, per the open-shape contract.
 *
 * Per the kind contract, an override key present with `undefined` is
 * treated as absent and the default applies, while `null` and `false`
 * are values and win verbatim.
 *
 * @throws RangeError on a negative, fractional or non-finite threshold —
 *   the factory is a boundary and does not coerce invalid input (see
 *   `./README.md` § Configuration).
 */
function config(overrides: Partial<LensConfig> = {}): LensConfig {
	// Drop `undefined`-valued keys BEFORE the spread: a bare spread would let
	// `{ oneMoreAfter: undefined }` shadow the default with `undefined`,
	// violating the kind contract's absent-key rule. `null`/`false` survive the
	// filter and win verbatim (no `??` / `||` coercion).
	const defined = Object.fromEntries(
		Object.entries(overrides).filter(
			(entry): entry is [string, SerializableValue] => entry[1] !== undefined,
		),
	);
	refuseOutOfRangeThresholds(defined);
	// `cloneAndFreeze` (not `freezeInPlace`) so a caller-supplied overrides
	// object is NOT frozen as a side-effect.
	return cloneAndFreeze<LensConfig>({
		oneMoreAfter: 2,
		skipAfter: 4,
		...defined,
	});
}

/**
 * Whether this lens can serve the embodiment:
 * `facts.tokens.ok && facts.tokens.value.inputElements !== undefined`.
 *
 * Two conditions (human ruling 2026-08-19). The tokens stage because a
 * source that does not lex has no sequence at all. The member's presence
 * because it is optional — embody publishes it on every successful
 * tokenization except when its own derivation defected — so a successful
 * tokens stage does not by itself guarantee the sequence exists. Absent
 * it, this lens has nothing to build a stream from, so it declines and
 * is not offered.
 *
 * Presence is tested with `!== undefined` rather than `in`. Both narrow
 * under this repo's `exactOptionalPropertyTypes` — but `in`'s narrowing
 * DEPENDS on that flag, and only `!== undefined` still narrows without
 * it. The spelling is chosen to survive a compiler-config change, not
 * because `in` is wrong today.
 *
 * Stays pure: no logging, no side effect. The defect is already reported
 * loudly by the machinery that caused it.
 *
 * No syntax tree is read, so a program that lexes but does not parse is
 * served in full.
 */
function applicability(facts: Facts): boolean {
	return facts.tokens.ok && facts.tokens.value.inputElements !== undefined;
}

/**
 * Derives the stream from the input-element sequence the embodiment
 * publishes at `facts.tokens.value.inputElements`: every input element
 * carrying the fate its kind implies and, where it has one, its mark.
 *
 * Derives no element, and calls nothing — the scanning leaf owns the
 * derivation and its vocabulary, the embodiment publishes the result,
 * and this function reads the published member.
 *
 * Called behind `applicability`, so an unusable embodiment is a caller
 * bug rather than a state to absorb. Applicability has already required
 * the member's presence, so there is no absent-member state to handle
 * here — but its narrowing does not cross this function boundary, so
 * **both narrowing checks are re-made** — the stage's `ok`, then the
 * member — and a failure **throws**. That throw is unreachable whenever
 * applicability was honored, which is exactly the precondition the
 * scanning leaf states for its own inputs.
 *
 * @throws TypeError when the tokens stage did not succeed, or succeeded
 *   without the published member. (human ruling 2026-08-25) The class is
 *   the scanning leaf's own for an absent input, and an absent member is
 *   a wrong-**kind** case rather than the right-kind-wrong-**value** one
 *   `config` refuses with a `RangeError`.
 */
function readStream(facts: Facts): ReadonlyArray<StreamElement> {
	if (!facts.tokens.ok) {
		throw new TypeError(
			'spellme readStream: the tokens stage did not succeed; call behind applicability',
		);
	}
	const { inputElements } = facts.tokens.value;
	if (inputElements === undefined) {
		throw new TypeError(
			'spellme readStream: the tokens stage published no input elements; call behind applicability',
		);
	}
	// `freezeInPlace`, not `cloneAndFreeze`: the array and its wrappers are built
	// here, and each `element` it reaches is already frozen by the scanning leaf.
	return freezeInPlace(
		inputElements.map((element) => ({
			element,
			fate: FATE_BY_KIND[element.kind],
			marked: isMarked(element),
		})),
	);
}

/**
 * Advances a cursor past every element that advances on its own, so it
 * comes to rest on a claimable element or past the end of the stream.
 * The only writer of the cursor.
 */
function positionCursor(
	stream: ReadonlyArray<StreamElement>,
	from: number,
): number {
	let cursor = from;
	while (
		cursor < stream.length &&
		ADVANCES_ON_ITS_OWN[stream[cursor].element.kind]
	) {
		cursor += 1;
	}
	return cursor;
}

/**
 * Judges each field of a submitted claim independently against the
 * element at the cursor. No field is inferred from another.
 *
 * The one-more-character verdict compares the shown extent against the
 * element's own — longest match, from the sequence already derived —
 * and never consults a table of punctuators.
 *
 * The cursor is trusted rather than guarded. `positionCursor` is this
 * module's only writer of it and comes to rest only on a claimable
 * element, and the surface renders no claim form when nothing is
 * claimable — so an out-of-range cursor is a caller bug inside this
 * module, not a boundary this function stands on. That is the
 * difference from `readStream`, which is handed facts from outside the
 * module and therefore re-checks them.
 */
function judgeClaim(
	stream: ReadonlyArray<StreamElement>,
	cursor: number,
	claim: Claim,
): ClaimVerdicts {
	const { element } = stream[cursor];
	// The claim carries a WIDTH and the element a half-open `[start, end)` pair
	// (`./README.md` § Glossary, _extent_). The two are converted here, at the
	// boundary, rather than being treated as interchangeable.
	const trueExtent = element.end - element.start;
	return freezeInPlace<ClaimVerdicts>({
		elementKind: verdictOf(claim.elementKind === element.kind),
		extent: verdictOf(claim.extent === trueExtent),
		oneMore:
			claim.oneMore === null
				? null
				: verdictOf(
						claim.oneMore === oneMoreAnswerOf(element, claim, trueExtent),
					),
	});
}

/**
 * Produces the next session state from a judged claim: the element falls
 * when kind and extent both attest, and the one-more verdict never
 * blocks it. Any blocking field diverging moves nothing and raises the
 * attempt count.
 *
 * Takes the claim, its verdicts and the cursor they were judged at as
 * one value rather than as three parameters, because that triple is
 * exactly what the session records and what the surface later announces
 * — and because separate parameters would let a caller hand over a
 * claim, verdicts and a cursor that were never about each other.
 */
function settle(
	state: SessionState,
	stream: ReadonlyArray<StreamElement>,
	judged: JudgedClaim,
): SessionState {
	// The gate reads the two BLOCKING fields and never `oneMore`, which is judged
	// and announced and costs nothing but the saying (`./README.md` § One more
	// character, human ruling 2026-08-14). Naming both fields here rather than
	// testing the verdicts object as a whole is what keeps that rule visible at
	// the one place it could be broken.
	const blocked =
		judged.verdicts.elementKind !== 'attested' ||
		judged.verdicts.extent !== 'attested';
	if (blocked) {
		return freezeInPlace<SessionState>({
			...state,
			attempts: state.attempts + 1,
		});
	}
	// Attempts count per element and reset when the cursor advances
	// (`./README.md` § Configuration), so the reset belongs to the advance rather
	// than to the claim that earned it.
	return freezeInPlace<SessionState>({
		...state,
		cursor: positionCursor(stream, state.cursor + 1),
		attempts: 0,
		fallen: [...state.fallen, fall(stream[state.cursor], 'claimed')],
	});
}

/**
 * Hands the element at the cursor to the machine: it falls named and
 * unclaimed, and the cursor advances. Available once attempts reach the
 * way-past threshold; the gate is unchanged by it.
 */
function handOver(
	state: SessionState,
	stream: ReadonlyArray<StreamElement>,
): SessionState {
	return freezeInPlace<SessionState>({
		...state,
		cursor: positionCursor(stream, state.cursor + 1),
		attempts: 0,
		fallen: [...state.fallen, fall(stream[state.cursor], 'unclaimed')],
	});
}

/**
 * Next-step proposals for this lens. Returns the shared frozen empty
 * array — spellme is offered via its gate and contributes no
 * recommendations yet (see `./README.md` § Future direction).
 */
function recommend(): ReadonlyArray<Recommendation> {
	return EMPTY_RECOMMENDATIONS;
}

/**
 * Module-level frozen-empty-array constant — shared across all `recommend`
 * calls so the empty-result return is a stable reference (no per-call
 * allocation). `freezeInPlace`, not `cloneAndFreeze`: this array is built
 * here and no caller owns it.
 */
const EMPTY_RECOMMENDATIONS = freezeInPlace<ReadonlyArray<Recommendation>>([]);

/**
 * The two keys `config` resolves as thresholds. Every other key is an
 * unknown field, preserved verbatim under the open-shape contract and never
 * range-checked.
 */
const THRESHOLD_KEYS = ['oneMoreAfter', 'skipAfter'] as const;

/**
 * Where an element of each kind ends up (`./README.md` § The three fates, and
 * the mark): the ten claimable kinds land on the token tape, a comment and a
 * hashbang are lifted out and kept, and whitespace and a line terminator
 * evaporate.
 *
 * A table because **the fate is a function of the element kind alone** — which
 * the mark is not, and which is why the mark is derived separately.
 *
 * **Two type checks, not one, and the second is the stronger.** Totality over
 * the derivation's fourteen kinds catches a *missing* row — necessary because
 * only one claimable kind has its fate asserted anywhere in the suite, so a
 * partial table would pass every test in the module. The intersection with
 * `Record<ClaimableKind, 'token-tape'>` then catches a *wrong* row, pinning
 * each of the ten by value rather than by presence.
 *
 * ⚠ **Do not simplify this back to `Record<InputElementKind, Fate>`.** This
 * comment said totality "is the whole check" until 2026-08-25, which an AR-5
 * flagged as an invitation to do exactly that — and doing it silently reopens
 * the hole: with the intersection removed, `StringLiteral: 'set-aside'`
 * compiles. Both halves are load-bearing and both were verified by mutation.
 *
 * The ten repeated `'token-tape'` literals are deliberate and raise a
 * `sonarjs/no-duplicate-string` warning. That rule is downgraded to a warning
 * in `eslint.config.mjs` for exactly this shape — "extracting to constants
 * scatters what should read as a single record" — and a reader checking these
 * fourteen rows against `./README.md`'s fate table should not have to resolve
 * an alias to do it.
 */
const FATE_BY_KIND = freezeInPlace<
	Record<InputElementKind, Fate> & Record<ClaimableKind, 'token-tape'>
>({
	IdentifierName: 'token-tape',
	PrivateIdentifier: 'token-tape',
	Punctuator: 'token-tape',
	DivPunctuator: 'token-tape',
	RightBracePunctuator: 'token-tape',
	NumericLiteral: 'token-tape',
	StringLiteral: 'token-tape',
	Template: 'token-tape',
	TemplateSubstitutionTail: 'token-tape',
	RegularExpressionLiteral: 'token-tape',
	Comment: 'set-aside',
	HashbangComment: 'set-aside',
	WhiteSpace: 'consumed',
	LineTerminator: 'consumed',
});

/**
 * The four code points the specification counts as line terminators, per the
 * kind table at `../../lib/scanning/README.md` — "a run of LF, CR, U+2028,
 * U+2029".
 *
 * All four, and not just `\n`: every fixture STRING asserting a marked comment
 * uses `\n`, so `text.includes('\n')` passes this module's entire suite and is
 * wrong for a comment carrying any of the other three.
 */
const LINE_TERMINATORS = freezeInPlace(['\n', '\r', '\u2028', '\u2029']);

/**
 * Which element kinds advance on their own — the four the learner never claims
 * (`./README.md` § What the learner claims).
 *
 * Deliberately NOT derived from `FATE_BY_KIND`. The two agree today, but
 * `FATE_BY_KIND[kind] !== 'token-tape'` would make the cursor depend on which
 * fate means claimable — this lens's own reading — where the kind is what the
 * derivation itself publishes.
 *
 * Total over the derivation's fourteen kinds rather than a list of the four:
 * the compiler then refuses a widened upstream vocabulary here, where a list
 * would silently let a new trivia kind become claimable.
 *
 * **And intersected with the two domain unions**, so each row is pinned by
 * value against `types.ts` rather than merely present. Without that tie
 * `AdvancingKind` was referenced by nothing and this table silently restated
 * the same partition — edit either and they disagree in silence. ⚠ Do not
 * simplify it away; `Comment: false` compiles without it.
 *
 * ⚠ **Known residual, deliberately not closed here:** the tie catches a row
 * contradicting a union it belongs to, but nothing asserts the two unions
 * *partition* `InputElementKind`. Drop a kind from `AdvancingKind` without
 * adding it to `ClaimableKind` and that kind's rows fall back to unpinned in
 * both tables. Closing it means `AdvancingKind = Exclude<InputElementKind,
 * ClaimableKind>` in `types.ts` — a Phase-0 contract change, so a FLAG and the
 * human's, not a refactor (raised by AR-5, 2026-08-25, and never compiled).
 */
const ADVANCES_ON_ITS_OWN = freezeInPlace<
	Record<InputElementKind, boolean> &
		Record<AdvancingKind, true> &
		Record<ClaimableKind, false>
>({
	IdentifierName: false,
	PrivateIdentifier: false,
	Punctuator: false,
	DivPunctuator: false,
	RightBracePunctuator: false,
	NumericLiteral: false,
	StringLiteral: false,
	Template: false,
	TemplateSubstitutionTail: false,
	RegularExpressionLiteral: false,
	Comment: true,
	HashbangComment: true,
	WhiteSpace: true,
	LineTerminator: true,
});

/**
 * Whether the syntactic grammar reads a line break at this element
 * (`./README.md` § Glossary, _mark_). Two elements carry it (human ruling
 * 2026-08-20): a `LineTerminator`, which is one directly, and a block comment
 * containing one, which ECMA-262 §12.4 makes one for the syntactic grammar.
 *
 * **Gated on the kind first, and that gate is the whole point.** A
 * `StringLiteral` or a `Template` can carry a real line break in its own text
 * and must stay unmarked: the mark says what the grammar reads, never what the
 * characters contain. No fixture in this module holds one, so a text-only
 * predicate passes every test here and ships the defect to whoever renders it.
 *
 * A line comment needs no arm of its own — its text ends at the terminator, so
 * it can never contain one. That is why the prose says _block_ comment while
 * the check below needs no block/line distinction.
 */
function isMarked(element: InputElement): boolean {
	if (element.kind === 'LineTerminator') {
		return true;
	}
	if (element.kind === 'Comment') {
		return LINE_TERMINATORS.some((terminator) =>
			element.text.includes(terminator),
		);
	}
	return false;
}

/**
 * The answer the element sequence gives to "the extent on the stepper, plus one
 * more character — what would that be?" (`./README.md` § One more character).
 *
 * The run being asked about is the claimed extent **plus one**; judging against
 * the claimed extent itself is off by one exactly where the question is most
 * worth asking, at a stepper resting on the boundary. Nothing re-tokenizes and
 * no table of punctuators is consulted — the sequence already carries the true
 * extent, which is the whole reason a table cannot do this job: in `a?.5:b` the
 * element is `?` alone, because optional chaining is barred before a digit by a
 * restriction no table has a row for.
 *
 * ⚠ **The equal arm compares the kind the LEARNER CLAIMED against the element's
 * own, computed freshly here.** It must never read the `elementKind` verdict,
 * and must never share a hoisted boolean with the comparison that produces it:
 * either gives an identical result by construction, both are the inference
 * `./DOCS.md` § Execution phases 5 bars, and **no test in this module can catch
 * either**. `trueExtent` IS shared across two fields and that is safe for a
 * reason worth keeping visible — it is a *fact* about the element, where the
 * kind comparison is a *judgement* of a claim against one.
 */
function oneMoreAnswerOf(
	element: InputElement,
	claim: Claim,
	trueExtent: number,
): OneMoreAnswer {
	const shownRun = claim.extent + 1;
	if (shownRun !== trueExtent) {
		// One answer, two reasons, and only the second is approximate. LONGER than
		// the element is sound by longest match: had those characters formed a
		// legal element under the goal in force, the scanner would have taken
		// them. SHORTER is the one place `./README.md` says the answer is
		// approximate — a proper prefix is occasionally a legal element by itself,
		// as `1` is inside `1_000`.
		return 'not-an-element';
	}
	return claim.elementKind === element.kind ? 'same-kind' : 'different-kind';
}

/**
 * An element leaving the input tape, with whose doing it was
 * (`./README.md` § Glossary, _fall into place_ and _provenance_).
 *
 * Named because both ways an element can leave record the same shape and
 * differ only in the provenance they stamp: a claim that attested on both
 * blocking fields, or a hand-over once attempts reach the way past.
 */
function fall(element: StreamElement, provenance: Provenance): FallenElement {
	return freezeInPlace<FallenElement>({ element, provenance });
}

/**
 * One field's judgement as the two named semantic roles (`./README.md`
 * § Glossary, _verdict_). Every field is judged the same way — a comparison
 * against the element at the cursor — so naming the conversion once lets each
 * field at the call site read as the comparison it actually is.
 */
function verdictOf(agrees: boolean): Verdict {
	return agrees ? 'attested' : 'diverging';
}

/**
 * Refuses an out-of-range threshold at the factory boundary rather than
 * coercing it — a silently clamped configuration is an educator's setting
 * that did not take effect and said nothing (`./DOCS.md` § Decisions).
 *
 * Scoped to numbers on purpose. Negative, fractional and non-finite are the
 * three refusals `./README.md` § Configuration names, and all three are
 * properties a number can have; no document rules on a non-numeric value for
 * either key, so this does not invent one.
 */
function refuseOutOfRangeThresholds(
	defined: Record<string, SerializableValue>,
): void {
	for (const key of THRESHOLD_KEYS) {
		const value = defined[key];
		if (typeof value === 'number' && !isLegalThreshold(value)) {
			throw new RangeError(
				`spellme config: ${key} must be a non-negative integer, got ${value}`,
			);
		}
	}
}

/**
 * `./README.md` § Configuration's "Legal values" as a predicate — "Both are
 * non-negative integers". `Number.isInteger` is false for a fraction AND for
 * NaN and Infinity, so the three refusals that section names — negative,
 * fractional, non-finite — are all of them the negation of this one test.
 */
function isLegalThreshold(value: number): boolean {
	return Number.isInteger(value) && value >= 0;
}

// Intentionally unfrozen — `./index.tsx` freezes the composed `Lens`
// object at construction time, the consumer-facing freeze boundary.
const spellmeCore = {
	config,
	applicability,
	readStream,
	positionCursor,
	judgeClaim,
	settle,
	handOver,
	recommend,
};

export default spellmeCore;
