/**
 * @file The public contract of the Scheme reader — text in, located datums out.
 *
 * This module OWNS this contract and imports nothing: a consumer imports these
 * types and re-maps them into its own vocabulary — the dependency arrow points
 * DOWN into this `lib/` module, never up.
 *
 * Reading produces OBJECTS, NOT TEXT. A datum is plain nested data: a pair is a
 * two-element array `[car, cdr]`, an atom is a bare JS value or a one-key
 * box, the empty list is `null`. There is no `{ type, ... }` tag, no per-node
 * metadata, and no `isData` / `isQuoted` / `isSpecialForm` flag anywhere —
 * `'(1 2 3)` reads as the two-element list `(quote (1 2 3))` and the reader
 * stops. Whether a list is code or data is answered at evaluation time by an
 * evaluator's own special-form dispatch.
 *
 * Locations never sit ON a datum. They reach a caller through two projections
 * beside the datums ({@link SpansByPath}, {@link PathsByOffset}) and through
 * {@link ReadFailure}, so two structurally identical datums compare equal.
 *
 * Domain failure is a value; a throw is an infrastructure fault. Every
 * malformed-source condition returns a {@link ReadFailureReport}, an
 * enlivener's own exception included. What still throws is a malformed CALL.
 *
 * Vocabulary is pinned in README.md § Ubiquitous language; the refusal map in
 * README.md § Edge cases; identity, ownership and lifetime in data-model.md.
 */

// ─── Source locations ─────────────────────────────────────────────────────────

/**
 * A place in the source. `line` is 1-based and `column` is 0-based, matching
 * acorn's `locations: true` output and the convention the tier already uses
 * (`loop-guard`, `engine`). A restatement of an offset, carried so a consumer
 * can render without re-scanning — never a second identity.
 */
type SourcePosition = {
	readonly line: number;
	readonly column: number;
};

/**
 * A half-open range of source, `[start, end)` in character offsets.
 *
 * @remarks
 * Both ends carry a position, so a region spanning several lines can be
 * underlined to its close — most of what this module reports covers a stretch
 * rather than a character. `startPosition` restates `start` and `endPosition`
 * restates `end`; a span whose positions restate different offsets, or whose
 * `end` precedes its `start`, is a representable illegal state the stages
 * foreclose (data-model.md § Illegal states).
 */
type SourceSpan = {
	readonly start: number;
	readonly end: number;
	readonly startPosition: SourcePosition;
	readonly endPosition: SourcePosition;
};

// ─── The datum ────────────────────────────────────────────────────────────────

/**
 * A Scheme string literal, boxed so it cannot be confused with a symbol.
 *
 * @remarks
 * The box sits on the string rather than the symbol for three reasons: symbols
 * are the common atom, so keeping THEM bare is where readability is bought; a
 * Scheme symbol is an interned name with no identity while a Scheme string is
 * an object with identity, so the box is on the thing that will need one; and a
 * JS `Symbol` — the obvious alternative — is silently dropped by
 * `JSON.stringify` and throws on `structuredClone`, which would stop a datum
 * sequence reaching a sandboxed evaluator behind `postMessage`.
 */
type SchemeString = {
	readonly string: string;
};

/** The empty list, `()`. Not a pair and not an atom. */
type EmptyList = null;

/**
 * The two-slot cell every Scheme structure is built from: `[car, cdr]`.
 *
 * @remarks
 * A TWO-ELEMENT ARRAY, exactly two slots always. Slot 0 is the car and slot 1
 * the cdr; the tuple labels carry those names at the type level without
 * putting them in the runtime shape. `(1 2 . 3)` is `[1, [2, 3]]`.
 *
 * A proper list is a chain of pairs ending in {@link EmptyList}; an improper
 * list is a chain ending in anything else, which is why a PAIR — rather than
 * one flat array holding a list's elements — is the shape: `(1 2 . 3)` and
 * `("key" . 4)` are ordinary Scheme and have no flat form. The shape also
 * leaves no second way to write one datum: `(1 . (2 3))` IS `(1 2 3)` here
 * structurally, with no normalization rule to enforce it.
 *
 * WHY AN ARRAY RATHER THAN `{ car, cdr }` (human ruling 2026-09-16). The model
 * is unchanged — these are cons cells either way, and every property the
 * object spelling bought survives, including the no-second-encoding one above.
 * What changes is the cost of writing one down. A hand-written expectation
 * for `(define (square x) (* x x))` goes from 168 characters across six
 * wrapped lines to 72 on one, which README.md § Testing posture had been
 * carrying as an accepted standing cost; a datum crossing `postMessage` carries no
 * repeated keys; and a {@link DatumPath} becomes a literal access path into
 * the structure rather than a domain address needing translation.
 *
 * An earlier ruling rejected "arrays for proper lists and a second shape for
 * improper ones" — a DIFFERENT proposal, which needed a normalization rule.
 * This one does not, because it does not flatten anything.
 */
type Pair = readonly [car: Datum, cdr: Datum];

/**
 * One read value — the unit a consumer receives.
 *
 * @remarks
 * A `string` is a SCHEME SYMBOL; a Scheme string literal is a
 * {@link SchemeString}. That asymmetry is the module's central representation
 * decision — something has to distinguish a variable reference from a string
 * literal, or a downstream evaluator cannot work at all.
 *
 * `number` and `boolean` are whatever the corresponding {@link Enlivener}
 * produced. Under the defaults `1` and `1.0` are the same JS number: Scheme's
 * exact/inexact distinction lives behind the enlivener seam, and an injected
 * numeric tower is where it comes back. Under an injected enlivener this member
 * is whatever that factory returned — the reader validates nothing.
 */
type Datum = string | number | boolean | SchemeString | EmptyList | Pair;

/**
 * Every datum read from one source, in source order.
 *
 * @remarks
 * An array of datums, some of which are themselves arrays, because a
 * {@link Pair} is one. The outer array is the SEQUENCE and is not a pair; a
 * consumer walking a datum starts from an element of this, never from this.
 */
type DatumSequence = readonly Datum[];

// ─── Locating a datum ─────────────────────────────────────────────────────────

/**
 * A stable, dot-delimited address for one datum inside a result, rooted at
 * `$`: the sequence index, then one slot per step — `0` for a car, `1` for a
 * cdr. `$.0.1.0` is the second element of the first form.
 *
 * @remarks
 * The grammar is POSITIONAL, which is what keeps the numbers unambiguous: the
 * segment right after `$` is always a sequence index, and every segment after
 * that is always a pair slot. Nothing has to be decoded — since a
 * {@link Pair} is a two-element array, a path IS the access path. Split on
 * `.`, drop the `$`, index the sequence with the first segment and the datum
 * with the rest.
 * A bare `string` alias rather than a branded or template-literal type. The
 * reason is NOT `postMessage` — a brand is erased at runtime and would survive
 * a structured clone identically. It is that a brand buys compile-time
 * rejection of a literal typo and nothing at all against the case that actually
 * bites: a path persisted from an EARLIER read, which is a well-formed path
 * naming a different datum. Under numeric segments a typo is barely a separate
 * class any more — every single-character slip still yields a well-formed path,
 * and one that descends into a symbol resolves to a character rather than
 * missing, because a JS string answers numeric indexing. A brand cannot check a
 * digit against a structure either, so the conclusion is unchanged; what has
 * changed is that the guard is a runtime `Array.isArray` at each step, not a
 * type. The lookup's `SourceSpan | undefined` result is
 * where that is handled (data-model.md § Lifetime).
 *
 * A path names exactly one datum. THE REVERSE IS NOT A FUNCTION: two paths can
 * address the same JS value, and by design — two occurrences of `foo` are the
 * same primitive string under the defaults, and an interning numeric enlivener
 * returns one instance for two numerals precisely so `eq?` holds. A consumer
 * keyed by path never meets a collision; one keyed by value identity meets them
 * immediately and must tolerate it.
 */
type DatumPath = string;

/**
 * Every datum's span, keyed by its path. Total over the result: written datums
 * and structural ones alike.
 *
 * @remarks
 * A WRITTEN datum has text of its own — an atom, a literal `()`, a list's head
 * pair, and both halves of an abbreviation. A STRUCTURAL datum does not:
 * `(1 2 3)` is three pairs and only the first is written, since `$.0.1`
 * stands for `(2 3)`, which appears nowhere. A structural pair spans what it
 * contains; a SYNTHESIZED terminating empty list is zero-width AT THE END OF
 * ITS SIBLING `car`, immediately after the last element (human ruling
 * 2026-09-16). Not at the closing delimiter, which would place it outside its
 * own parent whenever anything separates the last element from the close, and
 * which an abbreviation has none of. Not at the end of its PARENT'S span
 * either: the two coincide for every list of two or more elements, but a
 * one-element list's terminator has the written head pair for a parent, so
 * `(1)` would place it at 3 — past the close — instead of at 2. All three
 * clauses concern the terminator a CLOSE DELIMITER SYNTHESIZES; a literally
 * written `()` in tail position, as in `(1 . ())`, is a written datum, keeps
 * its own two characters, and enters the offset index like any other.
 *
 * A lookup yields `SourceSpan | undefined` because the key is a caller-suppliable
 * string and `noUncheckedIndexedAccess` is off in this repo's `tsconfig.json` —
 * the union is written by hand so the type cannot assert a hit it has not got.
 */
type SpansByPath = Readonly<Record<DatumPath, SourceSpan | undefined>>;

/**
 * Indexed by source character offset: the path of the deepest WRITTEN datum
 * whose span covers that offset, or `undefined` where none does.
 *
 * @remarks
 * Exactly one slot per source offset — the module's only shape whose size
 * tracks input length rather than content. **Dense**: every slot is present and
 * a hole is written as an explicit `undefined`, never left sparse, because
 * `map` and `forEach` skip the holes of a sparse array and a consumer's
 * render-every-offset loop would otherwise silently differ. HOLES ARE LEGAL AND EXPECTED here:
 * whitespace between forms and comment text belong to no datum, and a datum
 * sequence has no root datum to cover them the way an AST's Program node does.
 * The array's length comes from the source's, never from the last datum — a
 * source ending in whitespace or a comment ends in a hole.
 *
 * Structural datums are deliberately absent: index them too and deepest-wins
 * starts answering questions nobody asked — the closing paren of `(1 2 3)`
 * would resolve to `(3)` and the space between `2` and `3` to the suffix
 * `(2 3)`, where a human means the list both times.
 */
type PathsByOffset = readonly (DatumPath | undefined)[];

// ─── The enlivener seam ───────────────────────────────────────────────────────

/**
 * A caller-supplied factory turning one lexeme into the live JS instance a
 * datum should hold. Reading is text → datum; ENLIVENING is lexeme → instance.
 *
 * @remarks
 * The lexeme is the token's text with only the delimiters and escapes the
 * reader itself owns already resolved: verbatim for a symbol, integer, decimal
 * or boolean (`1.5`, `foo`, `#t`), so an injected numeric tower never re-lexes;
 * DECODED for a string, because escape processing is the reader's own — it must
 * decode to find the closing quote at all. ONE EXCEPTION: the symbol an
 * abbreviation expands to has no source text, so its lexeme is the expansion
 * name (`quote`, `quasiquote`, `unquote`, `unquote-splicing`) while its span is
 * the prefix's.
 *
 * The `Datum` return type is a CALLER OBLIGATION, NOT A READER GUARANTEE: the
 * reader validates no return value. A factory that throws is caught and becomes
 * an `'enlivening-failed'` failure at that lexeme's span rather than escaping —
 * a factory is a domain act, not infrastructure, and a propagating throw would
 * discard every failure already collected. A returned object is neither cloned
 * nor frozen, because cloning would destroy the identity `eq?` depends on.
 */
type Enlivener = (lexeme: string) => Datum;

/**
 * One factory per kind of atom the reader dispatches on.
 *
 * @remarks
 * Five entries for four kinds of atom: `integer` and `decimal` split a number
 * LEXICALLY — on whether the lexeme carries a decimal point or an exponent — so
 * the reader can choose a factory. That split is a lexical classification the
 * reader must make to dispatch, never a claim about numeric semantics, which
 * stay behind this seam.
 */
type EnlivenerSet = {
	readonly symbol: Enlivener;
	readonly integer: Enlivener;
	readonly decimal: Enlivener;
	readonly string: Enlivener;
	readonly boolean: Enlivener;
};

/**
 * What a caller passes. Every field optional; a supplied `enliveners` may name
 * any subset, and the rest fall back to the module's own.
 *
 * @remarks
 * Distinct from {@link ResolvedReadConfig} because `exactOptionalPropertyTypes`
 * is on: an optional field cannot be explicitly assigned `undefined`, so the
 * partial a caller passes and the complete thing the reader runs on cannot be
 * one type.
 */
type ReadOptions = {
	readonly enliveners?: Partial<EnlivenerSet>;
};

/** Fully resolved config, no optional fields remaining — what the reader runs on. */
type ResolvedReadConfig = {
	readonly enliveners: EnlivenerSet;
};

// ─── Failure ──────────────────────────────────────────────────────────────────

/**
 * Why a source could not be read — the reader's closed refusal vocabulary.
 *
 * @remarks
 * - `'unclosed-list'` — an open delimiter was still on the frame stack when the
 *   tokens ran out. Reported ONCE PER OPEN FRAME, so a six-deep form missing its
 *   last close yields six, every one pointing at a syntactically correct open.
 *   The count is what the machine knows, not a guess at which one you meant.
 *   Spans that open delimiter ALONE (human ruling 2026-09-16): the stage that
 *   discovers it reads no characters, so it has no line and column for the end
 *   of the source.
 * - `'unexpected-close'` — a close delimiter with no open frame. Recorded and
 *   discarded; `)))` yields three.
 * - `'delimiter-mismatch'` — a close of the wrong kind, `(a]` or `[a)`. The
 *   mismatched close CONSUMES the frame, so one typo yields one failure rather
 *   than a mismatch plus an unclosed list.
 * - `'unterminated-string'` — an opening `"` with no closing `"` before the end
 *   of the source. Spans the whole unclosed run.
 * - `'invalid-escape'` — a backslash sequence outside `\a \b \t \n \r \" \\`.
 *   The escape is taken literally and the scan continues to the closing quote,
 *   so the rest of the string never leaks out to be lexed as code. SPANS THE
 *   TWO CHARACTERS OF THE ESCAPE, not the token around it, and one string
 *   holding several bad escapes yields one failure each (human ruling
 *   2026-09-16) — the only cause recorded inside a token that still completes,
 *   and the only one whose span is narrower than the thing that produced it.
 * - `'unterminated-block-comment'` — a `#|` with no matching `|#`, counting
 *   nesting, before the end of the source.
 * - `'dangling-prefix'` — one of the FIVE prefix forms with no datum after it:
 *   the four abbreviations `'`, `` ` ``, `,`, `,@`, or the datum comment `#;`.
 *   Named for the condition rather than for quote, so a dangling `,@` is not
 *   reported as a dangling quote.
 * - `'misplaced-dot'` — a `.` where a dotted tail cannot go: `(a . )`, `(. a)`,
 *   a second dot in one list (reported at the second), or a dot at top level.
 * - `'unreadable-token'` — a character sequence the reader cannot classify.
 *   Covers the out-of-scope `#` forms (`#(`, `#\a`, `#x1F`, `#true`) and
 *   number-shaped non-numbers (`1.2.3`, `1e`, `1+`), and each bar of a
 *   bar-notation symbol (`|foo bar|` → two failures, since `|` terminates a
 *   token and neither bar can begin a readable one). `#(` is a bare `#` here,
 *   because `(` terminates it — the list that follows scans normally and is
 *   discarded with everything else at settling.
 * - `'enlivening-failed'` — a caller-supplied {@link Enlivener} threw. Carries
 *   that lexeme's span; the throw never escapes `read`.
 */
type ReadFailureCause =
	| 'unclosed-list'
	| 'unexpected-close'
	| 'delimiter-mismatch'
	| 'unterminated-string'
	| 'invalid-escape'
	| 'unterminated-block-comment'
	| 'dangling-prefix'
	| 'misplaced-dot'
	| 'unreadable-token'
	| 'enlivening-failed';

/**
 * One typed refusal: what is wrong, and where. A value, never a thrown
 * exception. Carries no id and no ordinal — two failures with the same cause at
 * the same span would be the same failure, and the reader never produces one
 * twice.
 */
type ReadFailure = {
	readonly cause: ReadFailureCause;
	readonly span: SourceSpan;
};

// ─── The internal seam (scanning → building) ─────────────────────────────────

/**
 * What kind of lexical unit a {@link Token} is.
 *
 * @remarks
 * CLOSED, and deliberately holds no shape for a fault: a token-abandoning
 * lexical fault records a {@link ReadFailure} and emits no token at all, so
 * there is nothing for an eleventh member to represent.
 *
 * `'open'` and `'close'` carry which bracket in their lexeme, which is what lets
 * building tell a mismatch from an ordinary close. `'abbreviation'` carries
 * which prefix — `'`, `` ` ``, `,` or `,@`. `'datum-comment'` is the `#;`
 * marker: scanning cannot resolve where the datum it discards ends, because
 * that is a structural question, so it passes the marker on.
 */
type TokenKind =
	| 'open'
	| 'close'
	| 'symbol'
	| 'integer'
	| 'decimal'
	| 'string'
	| 'boolean'
	| 'dot'
	| 'abbreviation'
	| 'datum-comment';

/**
 * One lexical unit, with the span scanning measured for it and the lexeme
 * building will hand to a factory.
 *
 * @remarks
 * INTERNAL TO THE SEAM. No token appears in a {@link ReadResult}, and no
 * published shape refers to one — but the type is exported, because scanning
 * and building are separate files and the shape genuinely crosses between them.
 * That makes it a governed contract rather than a free implementation detail:
 * reshaping it means rewriting two test suites.
 *
 * `lexeme` follows the {@link Enlivener} contract — verbatim source text for a
 * symbol, integer, decimal or boolean; DECODED content for a string; the
 * delimiter or prefix character for the structural kinds.
 */
type Token = {
	readonly kind: TokenKind;
	readonly span: SourceSpan;
	readonly lexeme: string;
};

/**
 * Everything scanning produces from one source. Both lists are complete:
 * scanning always reaches the end of the source, so a failure never truncates
 * the token sequence.
 */
type ScanOutcome = {
	readonly tokens: readonly Token[];
	readonly failures: readonly ReadFailure[];
};

/**
 * Everything building produces from one token sequence — including both
 * projections, which are built here because this is the only stage holding
 * paths and spans at the same time.
 *
 * @remarks
 * NOT a {@link ReadResult}: the datums here are provisional. Building continues
 * past a failure so more failures can be found, and settling discards every
 * datum and span it built whenever `failures` is non-empty.
 *
 * `failures` is in SOURCE ORDER — span start, then span end — not in the order
 * the fold happened to find them. Unwinding a frame stack reaches the innermost
 * unclosed open first, so `(((` would report 2, 1, 0 without this.
 */
type BuildOutcome = {
	readonly datums: DatumSequence;
	readonly byPath: SpansByPath;
	readonly byOffset: PathsByOffset;
	readonly failures: readonly ReadFailure[];
};

// ─── The result ───────────────────────────────────────────────────────────────

/**
 * A source read in full: its datums, and both directions of the span
 * projection. Reading is never partial, so this arm means every datum in the
 * source is present.
 */
type ReadSuccess = {
	readonly ok: true;
	readonly datums: DatumSequence;
	readonly byPath: SpansByPath;
	readonly byOffset: PathsByOffset;
};

/**
 * A source that could not be read: every independent problem the reader found,
 * in source order — by span start, then span end, then scanning's before
 * building's.
 *
 * @remarks
 * A NON-EMPTY tuple, so a refusal with no stated cause is a compile error.
 * NO DATUMS ACCOMPANY IT: the reader builds datums past a failure in order to
 * keep finding more, and discards every one at settling. An evaluator must
 * never be handed a partially-read program.
 */
type ReadFailureReport = {
	readonly ok: false;
	readonly failures: readonly [ReadFailure, ...ReadFailure[]];
};

/**
 * What `read` returns. Follows the package's `ok`-boolean convention — the
 * boolean is the discriminant, true exactly on the datums.
 */
type ReadResult = ReadSuccess | ReadFailureReport;

/**
 * Drain a whole source string into the datums it contains.
 *
 * @remarks
 * DIVERGES FROM SCHEME DELIBERATELY: Scheme's `read` takes ONE datum from a
 * port; this one takes EVERY datum from a string. It is not a port, holds no
 * position between calls, and has no end-of-file object.
 */
type Read = (source: string, options?: ReadOptions) => ReadResult;

// ─── Exports ──────────────────────────────────────────────────────────────────

export type {
	SourcePosition,
	SourceSpan,
	SchemeString,
	EmptyList,
	Pair,
	Datum,
	DatumSequence,
	DatumPath,
	SpansByPath,
	PathsByOffset,
	Enlivener,
	EnlivenerSet,
	ReadOptions,
	ResolvedReadConfig,
	ReadFailureCause,
	ReadFailure,
	TokenKind,
	Token,
	ScanOutcome,
	BuildOutcome,
	ReadSuccess,
	ReadFailureReport,
	ReadResult,
	Read,
};
